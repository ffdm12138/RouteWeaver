# Capture the first datagram only, sent to our own UDP socket on loopback.
$ErrorActionPreference = 'Stop'
if (-not [System.Net.Quic.QuicConnection]::IsSupported) { throw 'This test needs PowerShell with QUIC support' }
foreach ($name in @('c2c.cdn.weixin.qq.com','gchat.qpic.cn','stun.qpic.cn','unclassified.media-test.invalid')) {
 $receiver=[System.Net.Sockets.UdpClient]::new([System.Net.IPEndPoint]::new([System.Net.IPAddress]::Loopback,0))
 $opts=[System.Net.Quic.QuicClientConnectionOptions]::new()
 $opts.RemoteEndPoint=$receiver.Client.LocalEndPoint
 $opts.DefaultCloseErrorCode=0
 $opts.DefaultStreamErrorCode=0
 $opts.ClientAuthenticationOptions=[System.Net.Security.SslClientAuthenticationOptions]::new()
 $opts.ClientAuthenticationOptions.TargetHost=$name
 $opts.ClientAuthenticationOptions.ApplicationProtocols=[System.Collections.Generic.List[System.Net.Security.SslApplicationProtocol]]::new()
 $opts.ClientAuthenticationOptions.ApplicationProtocols.Add([System.Net.Security.SslApplicationProtocol]::new('h3'))
 $cts=[System.Threading.CancellationTokenSource]::new(3200)
 try {
   $rxTask=$receiver.ReceiveAsync()
   $txTask=[System.Net.Quic.QuicConnection]::ConnectAsync($opts,$cts.Token).AsTask()
   if (!$rxTask.Wait(1800)){if ($txTask.IsFaulted) {throw $txTask.Exception};throw 'loopback initial not received'}
   $buf=$rxTask.Result.Buffer
   [IO.File]::WriteAllBytes((Join-Path (Get-Location) ($name+'.initial')),$buf)
   Write-Output "$name $($buf.Length) $([System.Convert]::ToHexString($buf[0..4]))"
 }finally {$cts.Cancel();$receiver.Dispose();$cts.Dispose()}
}
