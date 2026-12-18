


/*

//vnc-proxy.js:

10-12-26


*/
        var version='v1.0.0';
        var df=true,did='vnc-proxy';
                                                                                console.clear();
                                                                                terminal_title(did+' '+version);
                                                                                console.log();
                                                                                console.json=(...args)=>args.forEach(v=>console.log(JSON.stringify(v,null,4)));
                                                                                //console.json(process.argv);
                                                                                
        var fs                      = require('fs');
        var path                    = require('path');
        var https                   = require('https');
        var net                     = require('net');
        
                                                                                libs.df=false;//libs.load=false;
        var {argv,argv_has}         = libs('argv.js','v2.0',{argv,argv_has});
        var server_cert             = libs('server-cert.js','v2.0',server_cert);
        var keysmod                 = libs('keys',keysmod);
        var wsmod                   = libs('wsmod-v2.0.js',wsmod);
                                                                                libs.df && console.log();
                                                                                
                                                                                
        var host                    = argv('h','host','0.0.0.0');
        var port                    = argv('p','port',6080);
        var vnc_host                = argv('vnc-host','vnc_host','127.0.0.1');
        var vnc_port                = argv('vnc-port','vnc_port',5900);
        
        var keys                    = keysmod();
        keys.keypressed             = key=>{
        
                                            if(key=='i')info();
                                            if(key=='b')lib.build();
                                            
                                      }//keypressed
        var {key,cert}              = server_cert();
        var ws                      = wsmod();
        
        
        var server                  = https.createServer({cert,key});
        
        server.on('error',error);
        server.on('request',request);
        server.on('upgrade',upgrade);
        
        server.listen(port,host);
        info();
        
        
        var transferDir   = path.join(__dirname,'transfers');
        fs.mkdirSync(transferDir,{recursive:true});
        
        
        
  //:
  
  
        function info(){
                                                                                console.log('===');
                                                                                console.log();
                                                                                console.log(`        file  :: ${__filename}`);
                                                                                console.log(`   listening  :: https://${host}:${port}/`);
                                                                                console.log();
                                                                                console.log('===');
                                                                                console.log();
        }//info
        
        
        function error(err){
                                                                                console.error(err);
        }//error
        
        
  //:
  
  
        function request(req, res){
        
              if(cors(req,res))return;
              cors.headers(res);
              
              if(ping(req,res))return;
              
              
              if(req.method=='GET' && req.url=='/files-list'){
                    files_list(req,res);
                    return;
              }
              
              if(req.method==='GET' && req.url==='/files'){
                    files(req,res);
                    return;
              }
              
              if(req.method==='POST' && req.url==='/upload'){
                    upload(req,res);
                    return;
              }
              
              if(req.method==='GET' && req.url.startsWith('/download/')){
                    download(req,res);
                    return;
              }
              
              res.writeHead(404);
              res.end('Not found');
              
        }//request
        
        
        function upgrade(req,socket,head){
                                                                                console.log('client connected');
              var con       = ws.upgrade.server(req,socket);
              
              con.onerror   = err=>{
                                                                                console.error('client.error');
                                                                                console.error(err);
              }//onerror
              
              con.onrec   = payload=>{
              
                    if(vncSocket.writable)vncSocket.write(payload);
                    
              }//onrec
              
              con.onclose   = ()=>{
                                                                                console.log('client disconnected');
                    vncSocket.destroy();
                    
              }//onclose
              
              
              var vncSocket   = net.connect(vnc_port,vnc_host);
              
              vncSocket.on('data',chunk=>{
              
                    //if(ws.readyState===ws.OPEN)
                    con.send.binary(chunk);
                    
              });
              
              vncSocket.on('close',()=>{
                                                                                console.log('vnc socket closed');
                    con.close();
                    
              });
              
              vncSocket.on('error',err=>{
                                                                                console.error('vnc socket error:',err.message);
                    con.close();
                    
              });
              
        }//upgrade
        
        
  //:
  
  
        cors.headers    = function(res){
        
              res.setHeader('access-control-allow-origin','*');
              res.setHeader('access-control-allow-headers','x-filename,content-type');
              
        }//headers
        
        
        function cors(req,res){
        
              if(req.method!=='OPTIONS'){
                    return;
              }
                                                                                //request.log(200,req);
              cors.headers(res);
              res.writeHead(200);
              res.end();
              return true;
              
        }//cors
        
        
        function ping(req,res){
        
              if(req.url!=='/ping'){
                    return;
              }
                                                                                //request.log(200,req,'ping');
              res.end('pong');
              return true;
              
        }//ping
        
        
  //:
  
  
        function files_list(req,res){
        
              var files   = fs.readdirSync(transferDir);
              var txt     = JSON.stringify(files);
              res.end(txt);
              
        }//files_list
        
        
        function files(req,res){
        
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
              
        }//files
        
        function upload(req,res){
        
              var name      = path.basename(req.headers['x-filename'] || `upload-${Date.now()}.bin`);
              var dest      = path.join(transferDir,name);
                                                                                console.log('/upload',name);
              var out       = fs.createWriteStream(dest);
              req.pipe(out);
              
              out.on('finish',()=>{
              
                    res.writeHead(200,{'Content-Type':'text/plain'});
                    res.end('OK');
                    
              });
              
        }//upload
        
        function download(req,res){
        
              var name        = path.basename(decodeURIComponent(req.url.replace('/download/','')));
              var filePath    = path.join(transferDir,name);
                                                                                console.log('/download',name);
              if(fs.existsSync(filePath) && fs.statSync(filePath).isFile()){
                    res.writeHead(200,{'Content-Disposition':`attachment; filename="${name}"`});
                    fs.createReadStream(filePath).pipe(res);
                    return;
              }
              
              res.writeHead(404);
              res.end('Not found');
              
        }//download
        
        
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
  
  
  
  
/*

//argv:d

18-04-25


*/

        function argv(id0,def){
        
              var args    = [...arguments];
              var ids     = [...arguments].slice(0,-1);
              def         = args.at(-1);
              
              var nj    = ids.length;
              for(var j=0;j<nj;j++){
              
                    var id    = ids[j];
                    
                    var nk    = process.argv.length;
                    for(var k=0;k<nk;k++){
                    
                          switch(process.argv[k]){
                          
                            case id         :
                            case '-'+id     :
                            case '--'+id    :
                                              var v   = process.argv[k+1];
                                              return v;
                                              
                          }//switch
                          
                    }///for
                    
              }//for
              return def;
              
        }//argv
        
        
        function argv_has(id0){
        
              var ids   = [...arguments];
              
              var nj    = ids.length;
              for(var j=0;j<nj;j++){
              
                    var id    = ids[j];
                    
                    var nk    = process.argv.length;
                    for(var k=0;k<nk;k++){
                    
                          switch(process.argv[k]){
                          
                            case id         :
                            case '-'+id     :
                            case '--'+id    :
                                              return true;
                                              
                          }//switch
                          
                    }///for
                    
              }//for
              
              return false;
              
        }//argv_has
        
        
        
/*

//keys:d

13-11-23

*/


        function keysmod(){
        
          var obj   = {};
          
          
                if(!process.stdin.isTTY){
                                                                                console.log('not tty');
                      return;
                }
                
                var ctrlc   = '\u0003';
                var esc     = String.fromCharCode(27);
                
                process.stdout.setEncoding('utf8');
                
                process.stdin.setRawMode(true);
                process.stdin.resume();
                process.stdin.setEncoding('utf8');
                process.stdin.on('data',keypressed);
                
                
                function keypressed(key){
                
                      if(typeof obj.keypressed=='function'){
                            var result    = obj.keypressed(key);
                            if(result===false){
                                  return;
                            }
                      }
                      
                      if(key==='r'){
                            if(typeof obj.reload!=='function'){
                                                                                console.log('reload not enabled');
                                  return;
                            }
                            
                            rem();
                            clear();
                                                                                console.log('reload');
                            obj.reload();
                      }
                      
                      if(
                            (key===ctrlc)   ||
                            (key==='q')     ||
                            (key===esc)
                      ){
                            process.exit();
                      }
                      
                      if(key===' '){
                            clear();
                                                                                console.log('---   clear   ---');
                      }
                      
                      if(key==='-'){
                                                                                console.log('---   ===    ---');
                      }
                      
                }//keypressed
                
                
                obj.rem=function(){return rem()}    //d
                
                function rem(){
                
                      process.stdin.off('data',keypressed);
                      
                }//rem
                
                
                obj.clear=function(){return clear()}    //d
                
                function clear(){
                
                      var esc   = '\x1B';
                      process.stdout.write(esc+'c');
                      //process.stdout.write('\033c');
                      console.clear();
                      
                }//clr
                
                
                
          return obj;
          
        }//keysmod
        
        
        
        
/*

//server-cert:

20-08-26

*/


        function server_cert(dir='./',load=true){
        
              if(typeof arguments[0]=='boolean'){
                    load    = arguments[0];
                    dir     = './';
              }
              
              var key;
              var cert;
              
              def();
              if(load!==false){
                    load_cert();
              }
              
              return {key,cert};
              
              
              function trim(txt){
              
                    return txt.split('\n').map(line=>line.trim()).join('\n');
                    
              }//trim
              
              
              function load_cert(){
              
                    var fs              = require('node:fs');
                    var load            = '';
                    
                    var fn              = dir+'key.pem';
                    if(fs.existsSync(fn)){
                          key           = fs.readFileSync(fn,'utf8');
                          load         += fn;
                    }
                    
                    var fn              = dir+'cert.pem';
                    if(fs.existsSync(fn)){
                          cert          = fs.readFileSync(fn,'utf8');
                          if(load){
                                load   += ' ';
                          }
                          load         += fn;
                    }
                    
                    if(load){
                                                                                      console.log('load_cert',load);
                    }
                    
              }//load_cert
              
              
              function def(){
              
                    key    = `
                          -----BEGIN RSA PRIVATE KEY-----
                          MIIEpAIBAAKCAQEAqvD7kk47a6sNWjX47x7ZuT5aIgQI+W2NaFPJhdsbDw9JkF0k
                          QGo6aWFIedpX5cBUF1zrZK+P7ku4SCbI2Z+Cueg3b6bAzacQ9HUP6UMXaZHs9EXz
                          2IeUXKnJmqjaPtah97Z1oazp5B07gPPYbUsf1YeUGyBj5UQqJU+HSOzhv3Hdfdkq
                          RhtVwQmLZ0v16ayCLYvUBeVuCDm+7G7lLNHsr4+9J9fzip/avP4ZJl0Pz07MpLby
                          tjqLUdgsL8iH2ObmP55NVaFqVxK0KuEhoM1p9p3JbP3QtxwKhtxNdKZGDk+iZ0Uo
                          toH2GjjkHg2CHLPSMySD0+08yN+ZqToJEqO2QQIDAQABAoIBADZWI6F9/KVc2gGy
                          5k4cIFkh2MS3Q6MFj8151LUX0KIY2elpsfxHyAl3QvJ41TfSyugiQTDgHYBB0XId
                          4fpLGeK+TeDPwLmeQWVzUHt1OBv2prt/AOPzNNW/orXmtnkDALkc5oddz3sTT7bN
                          zB3xo0zcq9dzlE1sPXlerkIgCiIwKpDi2y9c97L+SFxswvf0R0dpFPkhCyfAbXL5
                          owHo7hYqLLl7tk+KnMcl+72mp1fNlpUbaMITp5vztry4OL/kCFUdDYd5OFCYClAT
                          pLGBsLQiSAGh+KOWJVShhlkpkpriWhwQWsPp6fYej7FZ18oZ/UgbOebhWqT2n6RJ
                          ZwUuIAECgYEA1gr5v2ITmPO+J3CVWNDTWfyZqk+Dy/RpGRnWjX1FdmYrXDwafjI4
                          h/Y0H+RJ82wlxrRq+SUuRmqBaxa2/nG5Takrg3Qs8X/XHBeGDHrDK7QsQGKGxmOC
                          I2EKCVZCndaKUUrufXQb2sf23uBVoxpkqvENGLsqiq0gCWIvZQpAnVECgYEAzHMZ
                          3LTwDmZjb27JGnuozDnKGMagf8Hg50Fm6tAKfvL5YamSZqg4YFJbC01zABfLQUjy
                          vEB6QfWNlBEFFRm/x9xhD23CVh1sBnoEUHb4IH+OShL+YrzO4YKKwgVrYJfbeT2i
                          rV6nm4R872rS5HdGzfd3vN1wfVYhB+KnZ7AKjfECgYEAiFNTQDbqPne3/Ayzwm62
                          vlCpWpTsX6GasrcHNPS9oixun39UbF32LXp9NnbDNvwBj25n16l7sLOzHA7KnIK4
                          QCNoKIB9A4+l5SmCYj5qQlKuAJAAQSktwPTUXKAJK9hyHla4UUT7XLwRm2CMiqaL
                          yWhgLAlBjjO3/OIBR7xg7RECgYEArWs8lq+LqEtFMPJB9wrJZWHngRiKb5Pe14ns
                          aGTLYl9rFWIm4pjyKRHyVCX/1CZarCfabcArc+N7kgrVys4qlLbkRZgObclLJjs9
                          iZtAYSCRa1etG8eXnEWEuYqrSCXHbpHPeUt+1DWPW+26sTxTfMXadQNINahnIC8r
                          XJJAgaECgYB4ebF/2oodjZeM1QmKuUpABhBLKRwvVV0M/Eyor3b8muC+XpgbOR5q
                          VmW3W2dGFtg91DApwpAdZWNM2LwkYxhSIigirP76F8ByBH+Ag0qLw7Dj1qZf0KZF
                          owZ71DB9vdA02jynFiJVphYPeR/YJBkGMchrYtEdheSaoBhZLbcxcw==
                          -----END RSA PRIVATE KEY-----
                    `;
                    
                    
                    cert   = `
                          -----BEGIN CERTIFICATE-----
                          MIIDcjCCAlqgAwIBAgIBATANBgkqhkiG9w0BAQUFADAlMSMwIQYDVQQDExpsb2Nh
                          bGhvc3QgdGVzdCBjZXJ0aWZpY2F0ZTAeFw0yNTA4MDcxMzM0MDBaFw0yNjA4MDcx
                          MzM0MDBaMCUxIzAhBgNVBAMTGmxvY2FsaG9zdCB0ZXN0IGNlcnRpZmljYXRlMIIB
                          IjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqvD7kk47a6sNWjX47x7ZuT5a
                          IgQI+W2NaFPJhdsbDw9JkF0kQGo6aWFIedpX5cBUF1zrZK+P7ku4SCbI2Z+Cueg3
                          b6bAzacQ9HUP6UMXaZHs9EXz2IeUXKnJmqjaPtah97Z1oazp5B07gPPYbUsf1YeU
                          GyBj5UQqJU+HSOzhv3HdfdkqRhtVwQmLZ0v16ayCLYvUBeVuCDm+7G7lLNHsr4+9
                          J9fzip/avP4ZJl0Pz07MpLbytjqLUdgsL8iH2ObmP55NVaFqVxK0KuEhoM1p9p3J
                          bP3QtxwKhtxNdKZGDk+iZ0UotoH2GjjkHg2CHLPSMySD0+08yN+ZqToJEqO2QQID
                          AQABo4GsMIGpMAkGA1UdEwQCMAAwIAYDVR0RBBkwF4IJbG9jYWxob3N0hwR/AAAB
                          hwR/AAACMB0GA1UdDgQWBBSHZcPoMBEl4CkjiDq3EA/JHX72BDALBgNVHQ8EBAMC
                          AvQwOwYDVR0lBDQwMgYIKwYBBQUHAwIGCCsGAQUFBwMDBggrBgEFBQcDBAYIKwYB
                          BQUHAwEGCCsGAQUFBwMIMBEGCWCGSAGG+EIBAQQEAwIA5zANBgkqhkiG9w0BAQUF
                          AAOCAQEAEbQGZsY4maCkkCbpKTiO2sOZBLlbjVxGIt8/YPBTpA0pppfzRYIL0l+r
                          qDcSIvd+oJx2ctQnxsIABJhwTo6ibOJXpB6g4O7jG1gWciajyQK8MwYVp/UrYfVF
                          FM+JopxryEHzv3pZ6tLWPgZ/uKme9vJ2f62gDxKl+L7glW1OZqlzsgqes5yXIln9
                          GevVRUeoxKO7dvV3oVdI8lauY2MFoTHahkY1TDV0L/ysuaWixulp4qw6sxIuk9Ij
                          oz1EuTyR1PdxBTtvjjb5jGs6uynAtRzBJjoWYcwZWRRJtcpd9Rdhshe1VBo0Fn+L
                          R59dH9TiW6uixGS88c3LslTRbW57qw==
                          -----END CERTIFICATE-----
                    `;
                    
                    key     = trim(key);
                    cert    = trim(cert);
                    
              }//def
              
        }//server_cert
        
        
        
        
        
        
        
/*

//wsmod:d

03-09-22
31-10-22    - multiple connections


*/

        //module.exports    = wsmod;
        
        
function wsmod(debug){

  var obj   = {};
  
        var df          = typeof debug!='undefined' ? debug : true;
        
        
        var crypto      = require('crypto');
        var http        = require('http');
        var https       = require('https');
        
        const two16     = Math.pow(2,16);
        const two64     = Math.pow(2,64);
        
        
        
        
        
        var op          = {};
        var frame       = {};
        obj.frame       = frame;
        var rd          = {};
        var wt          = {};
        var pos         = {};
        var mask        = {};
        var extlen      = {};
        var bit         = {};
        var display     = {};
        
        
  //:
  
        obj.client=function(url,hdrs,onrec,onerror,onclose,callback){    //d
        
              if(!callback){
                    var promise   = new Promise(res=>callback=res);
              }
              
              handshake.client(url,hdrs,complete);
              
              return promise;
              
              
              function complete(socket,head){
              
                    if(socket===null){
                          callback(null);
                          return;
                    }
                    
                    var con   = upgrade(socket,onrec,onerror,onclose);
                    rec(con,head);
                    callback(con);
                    
              }//complete
              
        }//client
        
  //:
  
        obj.upgrade=function(socket,onrec,onerror,onclose){return upgrade(socket,onrec,onerror,onclose)}    //d
        
        function upgrade(socket,onrec,onerror,onclose){
        
              var con   = connection(socket,onrec,onerror,onclose);
              return con;
              
        }//upgrade
        
        
        obj.upgrade.server=function(req,socket,onrec,onerror,onclose){return upgrade.server(req,socket,onrec,onerror,onclose)}    //d
        
        upgrade.server=function(req,socket,onrec,onerror,onclose){
                                                                                df && console.log('upgrade');
              if(req.headers['upgrade'].toLowerCase()!=='websocket'){
                                                                                df && console.log(req.url,'bad request',req.headers['upgrade']);
                    socket.end('HTTP/1.1 400 Bad Request');
                    return;
              }
              
              handshake(req,socket);
              
              var con   = upgrade(socket,onrec,onerror,onclose);
              return con;
              
        }//upgrade.server
        
        
        obj.upgrade.deny=function(socket){return upgrade.deny(socket)}    //d
        
        upgrade.deny=function(socket){
        
              socket.end(
                    'HTTP/1.1 401 Web Socket Protocol Handshake\r\n' +
                    'Upgrade: WebSocket\r\n' +
                    'Connection: Upgrade\r\n' +
                    '\r\n'
              );
              socket.destroy();
              
        }//deny
        
  //:
  //:
  
        function connection(socket,onrec,onerror,onclose){   //c
        
          var con   = {};
          
                list.push(con);
                
                
                con.onrec         = onrec;
                con.onerror       = onerror;
                con.onclose       = onclose;
                
                con.websocket     = socket;
                con.buffer        = Buffer.alloc(0);
                
                con.send          = {};
                
                
                var payload       = {};
                payload.buffer    = null;
                payload.type      = null
                payload.add       = function(frame){
                
                                        var fragment      = rd.payload(frame);
                                        payload.buffer    = Buffer.concat([payload.buffer,fragment]);
                                        
                                        var fin           = rd.fin(frame);
                                        if(fin){
                                              call('rec',payload.buffer,payload.type,con);
                                              payload.reset();
                                        }
                                        
                                    }//add
                payload.reset     = function(){
                
                                          payload.buffer   = Buffer.alloc(0);
                                          payload.type     = null;
                                          return payload;
                                          
                                    }//reset
                                    
                con.payload       = payload.reset();
                
  //:
  
                con.send.frame=function(buffer){
                
                      var r   = send(con,buffer);
                      return r;
                      
                }//send
                
                con.send.text=function(str){
                
                      var r   = send.text(con,str);
                      return r;
                      
                }//send.text
                
                con.send.binary=function(buffer){
                
                      var r   = send.binary(con,buffer);
                      return r;
                      
                }//binary
                
                con.send.ping=function(){
                
                      var r   = send.ping(con);
                      return r;
                      
                }//send.ping
                
                con.send.json=function(json){
                
                      var txt   = JSON.stringify(json);
                      var r     = send.text(con,txt);
                      return r;
                      
                }//send.json
                
  //:
  
                con.close=function(){
                
                      close(con);
                      
                }//close
                
  //:
  
                socket.on('data',data=>{
                
                      rec(con,data)
                      
                });
                
                socket.on('error',err=>{
                
                      call('error',err,con);
                      
                });
                
                socket.on('close',()=>{
                
                      call('close',con);
                      
                });
                
  //:
  
                var fn          = {};
                fn.rec          = [];
                fn.error        = [];
                fn.close        = [];
                
                
                con.on=function(name,userfn){
                
                      if(typeof userfn!=='function'){
                            return;
                      }
                      var list    = fn[name];
                      if(!list){
                            return;
                      }
                      list.push(userfn);
                      
                }//on
                
                con.remove=function(name,userfn){
                
                      var list    = fn[name];
                      if(!list){
                            return;
                      }
                      var n       = list.length;
                      for(var i=0;i<n;i++){
                      
                            var userfn2   = list[i];
                            if(userfn2===userfn){
                                  list.splice(i,1);
                                  return;
                            }
                            
                      }//for
                      
                }//remove
                
                
                function call(name){
                
                      var args    = Array.prototype.slice.call(arguments,1);
                      var main    = con['on'+name];
                      call(main);
                      fn[name].forEach(call);
                      
                      function call(fn){
                      
                            if(typeof fn!=='function'){
                                  return;
                            }
                            fn.apply(null,args);
                            
                      }//call
                      
                }//call
                
                
            return con;
            
        }//connection
        
  //:
  
        var list    = [];
        obj.list    = list;
        
        list.remove=function(con){
        
              var n   = list.length;
              
              for(var i=0;i<n;i++){
              
                    if(list[i]===con){
                          list.splice(i,1);
                          return;
                    }
                    
              }//for
              
        }//remove
        
        list.closeall=function(){
        
              var n   = list.length;
              
              for(var i=n-1;i>=0;i--){
              
                    var con   = list[i];
                    close(con);
                    
              }//for
              
        }//closeall
        
        
  //:
  
  
  
  
        function handshake(req,socket){
        
              var headers   = [
                    'HTTP/1.1 101 Web Socket Protocol Handshake',
                    'Upgrade: WebSocket',
                    'Connection: Upgrade'
              ];
              
              var key   = req.headers['sec-websocket-key'];
              if(key){
                    var hash    = genhash(key)
                    headers.push('Sec-WebSocket-Accept: '+hash);
              }
              
              headers   = headers.join('\r\n');
              headers  += '\r\n\r\n';
              
              socket.write(headers);
              
              
              function genhash(key){
              
                    var fn      = crypto.createHash('sha1');
                    var data    = fn.update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11','binary');
                    var b64     = data.digest('base64');
                    return b64;
                    
              }//genhash
              
        }//handshake
        
        handshake.client=function(url,user_hdrs,callback){
        
              if(!callback){
                    var promise   = new Promise((res,rej)=>callback=res);
              }
              
              url             = new URL(url);
              var secure      = (url.protocol==='wss:');
              var hostname    = url.hostname;
              var port        = url.port;
              var path        = url.pathname+url.search;
              
              var num   = Buffer.alloc(16);
              for(var i=0;i<16;i++){
              
                    num[i]    = Math.round(Math.random()*255);
                    
              }//for
              var b64   = num.toString('base64');
              
              if(typeof user_hdrs=='string'){
                    user_hdrs   = {origin:user_hdrs};
              }
              
              var hdrs    = {
                  'Upgrade'                 : 'websocket',
                  'Connection'              : 'Upgrade',
                  'Sec-WebSocket-Version'   : 13,
                  'Sec-WebSocket-Key'       : b64,
                  'Host'                    : hostname+':'+port,
              }
              Object.assign(hdrs,user_hdrs);
              
              var opts    = {
                  hostname              : hostname,
                  port                  : port,
                  method                : 'GET',
                  path                  : path,
                  headers               : hdrs,
                  rejectUnauthorized    : false
              }
              
              var req   = (secure ? https : http).request(opts);
              req.on('error',err=>{
                                                                                console.log(err)
              });
              req.on('upgrade',upgrade);
              req.on('response',response);
              req.end();
              
              return promise;
              
              
              function upgrade(response,socket,head){
              
                  if(validate(response)===false){
                        callback(null);
                        return;
                  }
                                                                                df && console.log('upgrade ok');
                  callback(socket,head);
                  
              }//upgrade
              
              function response(response){
                                                                                console.log('upgrade failed, response');
                    response.socket.end();
                    
              }//response
              
              function validate(response){
              
                    if(response.headers.upgrade.toLowerCase()!=='websocket'){
                                                                                console.log('validate upgrade failed - response.headers.upgrade : '+response.headers.upgrade);
                          response.socket.end();
                          return false;
                    }
                    
                    var sha1          = crypto.createHash('sha1');
                    sha1.update(b64+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11');
                    var expectedKey   = sha1.digest('base64');
                    
                    if(response.headers['sec-websocket-accept']!==expectedKey){
                                                                                console.log('validate upgrade failed - invalid key : '+response.headers['sec-websocket-accept']);
                        response.socket.end();
                        return false;
                    }
                    
              }//validateHandshake
              
        }//handshake.client
        
  //:
  
        function rec(con,buf){
        
              if(buf.length===0)return;
              con.buffer    = Buffer.concat([con.buffer,buf]);
              
              while(frame.available(con.buffer)){
              
                    var buf       = frame.rd(con.buffer);
                    con.buffer    = frame.remove(con.buffer);
                    
                    var opcode    = rd.opcode(buf);
                    
                    switch(opcode){
                    
                      case 0    : op.continuation(con,buf);       break;      //continuation
                      case 1    : op.text(con,buf);               break;      //text
                      case 2    : op.binary(con,buf);             break;      //binary
                      
                      case 8    : op.close(con);                  break;      //close
                      case 9    : op.ping(con);                   break;      //ping
                      case 10   : op.pong(con);                   break;      //pong
                      
                    }//switch
                    
              }//while
              
        }//rec
        
        function close(con){
        
              send.close(con);
              con.websocket.destroy();
              list.remove(con);
              
        }//close
        
  //:
  
        op.continuation=function(con,frame){
        
              if(con.payload.type===null){
                    close(con);
                    return;
              }
              
              con.payload.add(frame);
              
        }//continuation
        
        op.text=function(con,frame){
        
              if(con.payload.type!==null){
                    close(con);
                    return;
              }
              
              con.payload.type    = 'text';
              con.payload.add(frame);
              
        }//text
        
        op.binary=function(con,frame){
        
              if(con.payload.type!==null){
                    close(con);
                    return;
              }
              
              con.payload.type    = 'binary';
              con.payload.add(frame);
              
        }//binary
        
        op.close=function(con,frame){
        
              close(con);
              
        }//close
        
        op.ping=function(con){
                                                                                df && console.log('ping received');
              var buf   = frame.create.pong();
              send(con,buf);
              
        }//ping
        
        op.pong=function(){
                                                                                df && console.log('pong received');
        }//pong
        
  //:
  
        function send(con,buffer){
        
              con.websocket.write(buffer);
              
        }//send
        
        send.text=function(con,txt){
                                                                                //console.log('send : '+txt);
              var payload   = Buffer.from(txt,'utf8');
              var buffer    = frame.create(1,1,false,payload);
                                                                                //display.buffer(buffer);
              send(con,buffer);
              
        }//text
        
        send.binary=function(con,payload){
        
              var buffer    = frame.create(1,2,false,payload);
              send(con,buffer);
              
        }//binary
        
        send.ping=function(con){
        
              var buf   = frame.create.ping();
              send(con,buf);
              
        }//ping
        
        send.close=function(con){
        
              var buf   = frame.create.close();
              send(con,buf);
              
        }//close
        
  //:
  
        frame.rd=function(buffer){
        
              var len     = pos.endframe(buffer);
              var frame   = Buffer.alloc(len);
              buffer.copy(frame,0,0,len);
              return frame;
              
        }//rd
        
        frame.create=function(fin,opcode,ismasked,payload){
        
              payload       = payload||Buffer.alloc(0);
              
              var size      = frame.size(payload,ismasked);
              var buffer    = Buffer.alloc(size);
              
              wt.fin(buffer,fin);
              wt.opcode(buffer,opcode);
              wt.ismasked(buffer,ismasked);
              
              if(ismasked){
                    var buf    = mask.create();
                    wt.mask(buffer,buf);
                    mask.mask(payload,buf);
              }
              
              wt.paylen(buffer,payload.length);
              wt.payload(buffer,payload);
              
              return buffer;
              
        }//create
        
        frame.remove=function(buffer){
                                                                                //console.log('removeframe');
              var len   = pos.endframe(buffer);
              var num   = buffer.length-len;
              var buf   = Buffer.alloc(num);
              
              buffer.copy(buf,0,len);
              return buf;
              
        }//remove
        
        frame.size=function(payload,ismasked){
        
              var len     = payload.length;
              var ext     = extlen.len(len);
              var mask    = ismasked?4:0;
              
              var size    = 2+ext+mask+len;
              return size;
              
        }//size
        
        frame.available=function(buffer){
        
              if(buffer.length<2){
                    return false;
              }
              
              var ismasked        = rd.ismasked(buffer);
              var payloadlength   = rd.payloadlength(buffer);
              
              var hdr             = 2;
              var ext             = extlen.paylen(payloadlength);
              var hdrlen          = hdr+ext;
              
              if(buffer.length<hdrlen){
                    return false;
              }
              
              var mask            = ismasked?4:0;
              var paylen          = rd.paylen(buffer);
              var framelength     = hdrlen+mask+paylen;
              
              if(buffer.length<framelength){
                    return false;
              }
              
              return true;
              
        }//available
        
  //:
  
        frame.create.binary=function(buf){
        
              var buffer    = frame.create(1,2,0,buf);
              return buffer;
              
        }//binary
        
        frame.create.text=function(str){
        
              var payload   = Buffer.from(str,'utf8');
              var buffer    = frame.create(1,1,0,payload);
              return buffer;
              
        }//text
        
        frame.create.close=function(){
        
              var buffer   = frame.create(1,8);
              return buffer;
              
        }//close
        
        frame.create.ping=function(){
        
              var buffer   = frame.create(1,9);
              return buffer;
              
        }//ping
        
        frame.create.pong=function(){
        
              var buffer    = frame.create(1,10);
              return buffer;
              
        }//pong
        
  //:
  
        rd.fin=function(buffer){
        
              var byte    = buffer.readUInt8(0);
              var fin     = bit.rd(byte,7);
              return fin;
              
        }//fin
        
        rd.opcode=function(buffer){
        
              var byte      = buffer.readUInt8(0);
              var opcode    = byte & 15;
              return opcode;
              
        }//opcode
        
        rd.ismasked=function(buffer){
        
              var byte        = buffer.readUInt8(1);
              var ismasked    = bit.rd(byte,7);
              return ismasked;
              
        }//ismasked
        
        rd.payloadlength=function(buffer){
        
              var byte      = buffer.readUInt8(1);
              var paylen    = byte & 127;
              return paylen;
              
        }//payloadlength
        
        rd.extpaylen=function(buffer){
        
              var paylen    = rd.payloadlength(buffer);
              var len;
              
              if(paylen<126){
                    return null;
              }
              
              if(paylen===126){
                    len   = buffer.readUInt16BE(2)
                    return len;
              }
              
              len   = buffer.readBigUInt64BE(2);
              len   = Number(len);
              return len;
              
        }//extpaylen
        
        rd.paylen=function(buffer){
        
              var len     = rd.payloadlength(buffer);
              
              if(len<126){
                    return len;
              }
              
              len    = rd.extpaylen(buffer);
              return len;
              
        }//paylen
        
        rd.mask=function(buffer){
        
             var index    = pos.mask(buffer);
             var mask     = Buffer.alloc(4);
             buffer.copy(mask,0,index,index+4);
             return mask;
             
        }//mask
        
        rd.payload=function(buffer){
        
              var index     = pos.payload(buffer);
              var len       = rd.paylen(buffer);
              
              var payload   = Buffer.alloc(len);
              buffer.copy(payload,0,index,index+len);
              
              var ismasked    = rd.ismasked(buffer);
              if(ismasked){
                    var buf    = rd.mask(buffer);
                    mask.mask(payload,buf);
              }
              
              return payload;
              
        }//payload
        
  //:
  
        wt.fin=function(buffer,fin){
        
              var byte    = buffer.readUInt8(0);
              byte        = bit.wt(byte,7,fin);
              buffer.writeUInt8(byte,0);
              
        }//fin
        
        wt.opcode=function(buffer,opcode){
        
              var byte    = buffer.readUint8(0);
              
              for(var i=0;i<4;i++){
              
                    var v   = bit.rd(opcode,i);
                    byte    = bit.wt(byte,i,v);
                    
              }//for
              
              buffer.writeUInt8(byte,0);
              
        }//opcode
        
        wt.ismasked=function(buffer,ismasked){
        
              var byte    = buffer.readUInt8(1);
              byte        = bit.wt(byte,7,ismasked);
              buffer.writeUInt8(byte,1);
              
        }//ismasked
        
        wt.payloadlength=function(buffer,len){
        
              var byte    = buffer.readUInt8(1);
              
              if(len<126){
                    write(len);
                    return;
              }
              
              if(len<two16){
                    write(126);
                    return;
              }
              
              write(127);
              
              
              function write(num){
              
                    for(var i=0;i<7;i++){
                    
                          var v   = bit.rd(num,i);
                          byte    = bit.wt(byte,i,v);
                          
                    }//for
                    
                    buffer.writeUInt8(byte,1);
                    
              }//write
              
        }//payloadlength
        
        wt.extpaylen=function(buffer,len){
        
              if(len<126){
                    return;
              }
              
              if(len<two16){
                    buffer.writeUInt16BE(len,2);
                    return;
              }
              
              var lenn    = BigInt(len);
              buffer.writeBigUInt64BE(lenn,2);
              
        }//extpaylen
        
        wt.paylen=function(buffer,len){
        
              wt.payloadlength(buffer,len);
              wt.extpaylen(buffer,len);
              
        }//paylen
        
        wt.mask=function(buffer,mask){
        
              var index   = pos.mask(buffer);
              mask.copy(buffer,index);
              
        }//mask
        
        wt.payload=function(buffer,payload){
        
              var index   = pos.payload(buffer);
              payload.copy(buffer,index);
              
        }//payload
        
  //:
  
        pos.mask=function(buffer){
        
              var hdr       = 2;
              var paylen    = rd.payloadlength(buffer);
              var ext       = extlen.paylen(paylen);
              
              var index     = hdr+ext;
              return index;
              
        }//mask
        
        pos.payload=function(buffer){
        
              var mindex      = pos.mask(buffer);
              var ismasked    = rd.ismasked(buffer);
              var mask        = ismasked?4:0;
              
              var pindex      = mindex+mask;
              return pindex;
              
        }//payload
        
        pos.endframe=function(buffer){
        
              var pindex      = pos.payload(buffer);
              var plen        = rd.paylen(buffer);
              var framelen    = pindex+plen;
              return framelen;
              
        }//frame
        
  //:
  
        mask.create=function(){
        
              var mask    = Buffer.alloc(4);
              
              for(var i=0;i<4;i++){
              
                    var v   = Math.floor(Math.random()*256);
                    mask.writeUInt8(v,i);
                    
              }//for
              
              return mask;
              
        }//create
        
        mask.mask=function(payload,mask){
        
              var n   = payload.length;
              
              for(let i=0;i<n;i++){
              
                    var byte    = payload.readUInt8(i);
                    byte        = byte ^ mask[i&3];
                    payload.writeUInt8(byte,i);
                    
              }//for
              
        }//mask
        
  //:
  
        extlen.len=function(len){
        
              if(len<126){
                    return 0;
              }
              
              if(len<two16){
                    return 2;
              }
              
              return 8;
              
        }//size
        
        extlen.paylen=function(payloadlength){
        
              if(payloadlength<126){
                    return 0;
              }
              
              if(payloadlength===126){
                    return 2;
              }
              
              return 8;
              
        }//payloadlength
        
  //:
  
        bit.set       = function(num,n){return num | (1<<n)}
        bit.clear     = function(num,n){return num & ~(1<<n)}
        bit.wt        = function(num,n,v){return v ? bit.set(num,n) : bit.clear(num,n)}
        bit.rd        = function(num,n){return (num>>n) & 1}
        
  //:
  
        display.buffer=function(buffer,str){
        
              str   = str||'buffer';
              
              console.log();
              console.log(str+' : '+buffer.length);
              console.log();
              
              for(var i=0;i<buffer.length;i++){
              
                    var s       = (i+'').padStart(3);
                    
                    var byte    = buffer.readUInt8(i);
                    var str     = byte.toString(2);
                    str         = str.padStart(8,'0');
                    
                    console.log(s,' - ',str);
                    
              }//for
              
              console.log();
              
        }//buffer
        
        
        
        
        
        
  return obj;
  
//wsmod:d-
}






