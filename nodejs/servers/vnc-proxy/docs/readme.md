

## vnc-proxy.js

<input type=button value='download' onclick='btn.download()' style='font-size:16px'>


### Description


the vnc-proxy server translates websocket traffic to a tcp socket to display a vnc viewport in a webpage

it has no dependencies so can be run as a standalone file


the vnc-viewer connects to the vnc-proxy by websocket, the proxy then translates web traffic between the 
vnc server and the vnc-viewer


vnc-proxy is a lightweight Node.js bridge that terminates TLS (https:// and wss://) and forwards
bidirectional binary WebSocket frames from your browser over a standard local TCP socket to TightVNC
Server on port 5900. Alongside acting as a secure WebSocket-to-TCP tunnel so browsers can speak the
RFB protocol without mixed-content errors, it also serves a built-in /files HTTP endpoint for simple
file uploads and downloads between your local machine and the remote Windows laptop.



<br>




there is a vnc viewer at

[vnc-viewer [ext-code.com]](https://ext-code.com/utils/misc/vnc-viewer/vnc-viewer.html)


<br>



### usage

```

node vnc-proxy

```

```

node vnc-proxy.js

```




