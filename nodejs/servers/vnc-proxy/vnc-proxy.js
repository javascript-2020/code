


/*

//vnc-proxy.js:

10-12-26


*/
                                                                                console.clear();
                                                                                terminal_title('vnc-proxy');
                                                                                console.log();
                                                                                console.json=(...args)=>args.forEach(v=>console.log(JSON.stringify(v,null,4)));
                                                                                //console.json(process.argv);
                                                                                
        var fs                  = require('fs');
        var path                = require('path');
        var https               = require('https');
        var net                 = require('net');
        var {WebSocketServer}   = require('ws');
        
        
        
        
        
        var cert      = fs.readFileSync('cert.pem');
        var key       = fs.readFileSync('key.pem');
        
        var server    = https.createServer({cert,key},request);
        var wss       = new WebSocketServer({server});
        
        server.listen(6080,'0.0.0.0',()=>{
                                                                                console.log('WSS + File proxy listening on https://0.0.0.0:6080');
        });
        
        
        var transferDir   = path.join(__dirname,'transfers');
        fs.mkdirSync(transferDir,{recursive:true});
        
        
        
        function request(req, res){
        
              if(cors(req,res))return;
              
              res.setHeader('access-control-allow-origin','*');
              
              
              if(req.method=='GET' && req.url=='/files-list'){
                    var files   = fs.readdirSync(transferDir);
                    var txt     = JSON.stringify(files);
                    //res.setHeader('access-control-allow-headers','x-filename');
                    res.end(txt);
                    return;
              }
              
              if(req.method==='GET' && req.url==='/files'){
                    var files   = fs.readdirSync(transferDir);
                    var links   = files.map((f) => `<li><a href="/download/${encodeURIComponent(f)}">${f}</a></li>`).join('');
                    
                    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
                    res.end(`
                          <h3>Laptop File Transfer</h3>
                          <form method="POST" action="/upload" enctype="application/octet-stream">
                                <input type="file" id="picker" />
                                <button type="button" onclick="sendFile()">Upload to Laptop</button>
                          </form>
                          <h4>Files on Laptop (./transfers)</h4>
                          <ul>${links || '<li>No files yet</li>'}</ul>
                          <script>
                          
                                async function sendFile() {
                                
                                      var file    = document.getElementById('picker').files[0];
                                      if(!file)return alert('Pick a file first');
                                      var resp    = await fetch('/upload',{method:'POST',headers:{'x-filename':file.name},body:file});
                                      alert(resp.ok ? 'Uploaded!' : 'Upload failed');
                                      location.reload();
                                      
                                }//sendFile
                                
                          </script>
                    `);
                    return;
              }
              
              if(req.method==='POST' && req.url==='/upload'){
                    var rawName   = path.basename(req.headers['x-filename'] || `upload-${Date.now()}.bin`);
                    var dest      = path.join(transferDir,rawName);
                    var out       = fs.createWriteStream(dest);
                    req.pipe(out);
                    out.on('finish',()=>{
                    
                          res.writeHead(200,{'Content-Type':'text/plain'});
                          res.end('OK');
                          
                    });
                    return;
              }
              
              if(req.method==='GET' && req.url.startsWith('/download/')){
                    res.setHeader('access-control-allow-origin','*');
                    var name        = path.basename(decodeURIComponent(req.url.replace('/download/','')));
                    var filePath    = path.join(transferDir,name);
                    
                    if(fs.existsSync(filePath) && fs.statSync(filePath).isFile()){
                          res.writeHead(200,{'Content-Disposition':`attachment; filename="${name}"`});
                          fs.createReadStream(filePath).pipe(res);
                          return;
                    }
              }
              
              res.writeHead(404);
              res.end('Not found');
              
        }//request
        
        
  //:
  
  
        function cors(req,res){
        
              if(req.method!=='OPTIONS'){
                    return;
              }
                                                                                request.log(200,req);
              res.writeHead(200);
              res.end();
              return true;
              
        }//cors
        
        
  //:
  
        wss.on('connection',ws=>{
        
                                                                                console.log('noVNC WSS client connected');
                                                                                
              ws.on('message',data=>{
              
                    if(vncSocket.writable)vncSocket.write(data);
                    
              });
              ws.on('close',()=>vncSocket.destroy());
              
              
              var vncSocket   = net.connect(5900,'127.0.0.1');
              
              vncSocket.on('data',chunk=>{
              
                    if(ws.readyState===ws.OPEN)ws.send(chunk,{binary:true});
                    
              });
              
              vncSocket.on('close',()=>ws.close());
              
              vncSocket.on('error',err=>{
                                                                                console.error('VNC TCP error:', err.message);
                    ws.close();
                    
              });
              
        });
        
        
        
        
        
        
  //:
  
  
        function terminal_title(str){
                                                                                console.log(str);
              var esc   = String.fromCharCode(27);
              var c7    = String.fromCharCode(7);
              var cmd   = `${esc}]0;${str}${c7}`;
                                                                                process.stdout.write(cmd);
        }//terminal_title
        
        
        
        
  //:
  //:
  
  
        libs.df         = true;
        libs.enabled    = true;
        
        function libs(name,version,def){
                                                                                libs.df && process.stdout.write(`libs : ${name} => `);
                                                                                !libs.list && (libs.list=[]);
              if(arguments.length==1){
                    def       = name;
                    name      = null;
                    version   = null;
              }
              if(arguments.length==2){
                    def       = version;
                    version   = null;
              }
              
              /*
              var path    = require('node:path');
              var base    = path.dirname(require.main.filename);
              if(lib.base){
                    base    = lib.base;
              }
              */
              
              if(libs.load!==false){
                    if(name){
                    
                          if(name.endsWith('.js')){
                                name    = name.slice(0,-3);
                          }
                          
                          var paths   = [];
                          
                          
                        //  NODE_PATH
                        
                          if(!version){
                                paths.push(`${name}.js`);
                          }else{
                                paths.push(`${name}/${version}/${name}-${version}.js`);
                                paths.push(`${name}-${version}.js`);
                          }
                          
                          
                        //  libs/
                        
                          if(!version){
                                paths.push(`./libs/${name}.js`);
                          }else{
                                paths.push(`./libs/${name}/${version}/${name}-${version}.js`);
                                paths.push(`./libs/${name}-${version}.js`);
                          }
                          
                          
                        //  cwd
                        
                          if(!version){
                                paths.push(`./${name}.js`);
                          }else{
                                paths.push(`./${name}-${version}.js`);
                          }
                          
                          
                          var n   = paths.length;
                          for(var i=0;i<n;i++){
                          
                                var path    = paths[i];
                                try{
                                
                                      result    = require(path);
                                                                                libs.df && process.stdout.write(path+'\n');
                                                                                libs.list.push(require.resolve(path));
                                      return result;
                                      
                                }//try
                                catch(err){
                                
                                      if(err.code!=='MODULE_NOT_FOUND')throw err;
                                      
                                }//catch
                                
                          }//for
                          
                    }//name
              }//load
                                                                                libs.df && process.stdout.write('def\n');
              return def;
              
        }//libs
        
        
        libs.build   = function(){
                                                                                console.log('libs.build');
              var fs          = require('node:fs');
              var fn          = require.main.filename;
                                                                                console.log(fn);
              var txt         = fs.readFileSync(fn,'utf8');
              
              var i           = txt.indexOf('/'+'/libs:');
              i               = txt.indexOf('\n\n\n',i);
              txt             = txt.slice(0,i+3);
              
              libs.list.forEach((abs,i)=>{
                                                                                console.log(i,abs);
                    var js    = fs.readFileSync(abs,'utf8');
                    js        = js.replaceAll('module.exports','//module.exports');
                    txt      += js;
                    
              });
              
              var i   = fn.lastIndexOf('.');
              fn      = fn.slice(0,i)+'-build'+fn.slice(i);
                                                                                console.log(fn);
              fs.writeFileSync(fn,txt);
              
        }//build
        
        
  //:
  //libs:
  //:
  
  
  
  
  
  
  
  
  
  