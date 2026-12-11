

## vnc-proxy api


### command line arguments


the server supports the following command line arguments :

|arg          | description                     | default   | example          |
|-------------|---------------------------------|-----------|------------------|
|-p, -port    | specify port                    | 6080      | -p 3001                 |
|             |                                 |           |                         |
|-h, -host    | specify host                    | 0.0.0.0   | -h 192.168.8.139        |
|             |                                 |           |                         |
|-vnc-host    | specify vnc host                | 127.0.0.1 | -vnc-host 192.168.8.139 |
|             |                                 |           |                         |
|-vnc-port    | specify vnc port                | 5900      | -vnc-port 5900          |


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


### start the proxu

```

node vnc-proxy 

```

```

node vnc-proxy -h 0.0.0.0 -p 6080 -vnc-host 127.0.0.1 -vnc-port 5900

```



