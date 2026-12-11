

## ftp-proxy api


### command line arguments


the server supports the following command line arguments :

|arg          | description                     | default   | example          |
|-------------|---------------------------------|-----------|------------------|
|-p, -port    | specify port                    | 6080      | -p 3001                 |
|             |                                 |           |                         |
|-h, -host    | specify host                    | 0.0.0.0   | -h 192.168.8.139        |
|             |                                 |           |                         |
|-ftp-host    | specify ftp host                | 127.0.0.1 | -ftp-host 192.168.8.139 |
|             |                                 |           |                         |
|-ftp-port    | specify ftp port                | 5900      | -ftp-port 5900          |


during operation the server supports the folling keypresses :

|arg                    | description                     |
|-----------------------|---------------------------------|
|   esc / q / ctrl+c    | quit                            |
|                       |                                 |
|  space                | clear screen                    |
|                       |                                 |
| -   ( hyphen )        | insert a marker in the output   |
|                       |                                 |
|   i                   | display the main server info    |
|                       |                                 |


---


### start the proxy


```

node ftp-proxy 

```

```

node ftp-proxy -h 0.0.0.0 -p 3001 -ftp-host 192.168.8.139 -vnc-port 2222

```




