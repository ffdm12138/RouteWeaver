"""Call the official Windows x64 FlClash evaluate_script function on synthetic inputs.

The two pinned flutter_rust_bridge 2.13.0 dispatch tables use different ids.
Use an isolated process. Dart_CObject and the two UTF-8 strings follow the
Dart Native API and the SSE codec in FlClash's generated bindings.
"""
import ctypes as c
import json
import queue
import struct
from flclash_host import checked


_FINALIZE = c.CFUNCTYPE(None, c.c_void_p, c.c_void_p)


class _DartBytes(c.Structure):
    # Only kTypedData and kExternalTypedData delivering a Uint8List are used.
    _fields_ = [("kind", c.c_int32), ("_pad", c.c_int32), ("dtype", c.c_int32), ("size", c.c_ssize_t),
                ("data", c.c_void_p), ("peer", c.c_void_p), ("finalize", _FINALIZE)]


_POST = c.CFUNCTYPE(c.c_bool, c.c_int64, c.POINTER(_DartBytes))


class Scripts:
    def __init__(self, library, engine):
        self.func_id = {"mihomo": 27, "concord": 28}[engine]
        path = checked(library, engine + "-script")
        self.lib = c.CDLL(str(path))
        self.messages = queue.Queue()
        self.serial = 0

        @_POST
        def receive(port, pointer):
            value = pointer.contents
            if value.kind not in (7, 8) or value.dtype != 2 or not 0 < value.size <= 64 * 1024 * 1024:
                self.messages.put((port, None))
                return False
            data = c.string_at(value.data, value.size)
            if value.kind == 8:
                value.finalize(None, value.peer)
            self.messages.put((port, data))
            return True

        self.receive = receive
        self.lib.store_dart_post_cobject.argtypes = [_POST]
        self.lib.store_dart_post_cobject.restype = None
        self.lib.store_dart_post_cobject(self.receive)
        self.allocate = self.lib.frb_rust_vec_u8_new
        self.allocate.argtypes = [c.c_int32]
        self.allocate.restype = c.c_void_p
        self.send = self.lib.frb_pde_ffi_dispatcher_primary
        self.send.argtypes = [c.c_int32, c.c_int64, c.c_void_p, c.c_int32, c.c_int32]
        self.send.restype = None

    def evaluate(self, source, config):
        body = b"".join(struct.pack("<i", len(part)) + part
                        for part in (source, json.dumps(config, ensure_ascii=False).encode()))
        self.serial += 1
        ptr = self.allocate(len(body))
        if not ptr:
            raise MemoryError()
        c.memmove(ptr, body, len(body))
        self.send(self.func_id, self.serial, ptr, len(body), len(body))
        port, result = self.messages.get(timeout=15)
        if port != self.serial or not result or len(result) < 5:
            raise ValueError("Unexpected script response")
        status, size = struct.unpack_from("<Bi", result)
        if len(result) != 5 + size:
            raise ValueError("Unexpected script payload length")
        if status != 0:
            raise ValueError(result[5:245].decode(errors="replace"))
        return json.loads(result[5:])
