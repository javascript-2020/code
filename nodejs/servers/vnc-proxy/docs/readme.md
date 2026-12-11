

## vnc-proxy.js

<input type=button value='download' onclick='btn.download()' style='font-size:16px'>


### Description


the vnc-proxy server translates websocket traffic to a tcp socket to display a vnc viewport in a webpage

it has no dependencies so can be run as a standalone file


the vnc-viewer connects to the vnc-proxy by websocket, the proxy then translates web traffic between the 
vnc server and the vnc-viewer

<br>




there is a vnc viewer at

[vnc-viewer](https://ext-code.com/utils/misc/vnc-viewer/vnc-viewer.html)


<br>



### usage

```

node vnc-proxy

```

```

node vnc-proxy.js

```




