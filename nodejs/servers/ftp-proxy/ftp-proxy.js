


/*

//  ftp-proxy:d
//  version v2.0:

25-04-25
11-12-26


*/

        var version='v2.0.0';
        var df=true,did='ftp-proxy';
                                                                                console.clear();
                                                                                terminal_title(did+' '+version);
                                                                                //console.log(process.argv);
                                                                                console.log();
                                                                                console.json=v=>console.log(JSON.stringify(v,null,4));
                                                                                
        var ftp                     = require('basic-ftp');
        
        var path                    = require('path');
        var fs                      = require('fs');
        
                                                                                libs.df=false;libs.load=false;
        var resolve                 = libs('resolve.js',resolve);
        var {argv,argv_has}         = libs('argv.js','v2.0',{argv,argv_has});
        var server_cert             = libs('server-cert.js','v2.0',server_cert);
        var keysmod                 = libs('keys',keysmod);
        var getmime                 = libs('getmime-min.js',getmime);
                                                                                libs.df && console.log();
                                                                                
        var auth                    = argv('auth','auth-123');
        //var dir                     = argv('d','dir','');
        var host                    = argv('h','host','127.0.0.1');
        var port                    = argv('p','port',3003);
        
        var auto                    = argv_has('auto');
        var ftp_host                = argv('ftp-host','192.168.8.159');
        var ftp_port                = argv('ftp-port',2222);
        var ftp_user                = argv('ftp-user','');
        var ftp_pass                = argv('ftp-pass','hello@example.com');
        var ftp_secure              = argv_has('ftp-secure');
        var ftp_verbose             = argv('ftp-verbose',false);
        
        
        var fsp                     = fs.promises;
        var {O_CREAT}               = fs.constants;
        
        var keys                    = keysmod();
        keys.keypressed             = key=>{
        
                                            if(key=='i')info();
                                            if(key=='b')lib.build();
                                            
                                      }//keypressed
        var {key,cert}              = server_cert();
        
        
        var client                  = new ftp.Client();
        
        
        //var abs                     = path.resolve(__dirname,dir);
        //if(!abs.endsWith('/'))abs  += '/';
        
        
        resolve.df                  = false;
        
        var tmpfile                 = 'file.tmp';
        
        var remote                  = {};
        remote.dir                  = '/';
        //remote.dir    = '/Internal shared storage/';
        
        
        
        var file                    = {};
        var dir                     = {};
        
        
  //:
  
  
        var server    = require('https').createServer({key,cert});
        server.on('error',error);
        server.on('request',request)
        server.listen(port,host);
        info();
        
        
  //:
  
  
        //auto    = true;
        if(auto){
              (async()=>{
              
                    var params                  = {};
                    params.host                 = ftp_host;
                    params.port                 = ftp_port;
                    params.user                 = ftp_user;
                    params.password             = ftp_pass;
                    params.secure               = ftp_secure;
                    params.verbose              = ftp_verbose;
                    
                    if(!params.user)delete params.user;
                    
                    client.ftp.verbose    = params.verbose;
                                                                                console.log('connecting',params.host,params.port);
                    try{
                    
                          await client.access(params);
                                                                                console.log('connected');
                    }//try
                    catch(err){
                    
                          console.log(err)
                          process.exit();
                          
                    }//catch
                    
              })();
        }
        
        
  //:
  
  
        function info(){
                                                                                console.log('===');
                                                                                console.log();
                                                                                console.log(`        file  :: ${__filename}`);
                                                                                console.log(`   listening  :: https://${host}:${port}/`);
                                                                                //console.log(`     serving  :: ${docroot}`);
                                                                                //serve.enabled && console.log('     serve.enabled');
                                                                                console.log();
                                                                                console.log('===');
                                                                                console.log();
        }//info
        
        
        function error(err){
                                                                                console.error(err);
        }//error
        
  //:
  
  
        function request(req,res){
        
              if(cors(req,res)){
                                                                                request.log(req);
                    return;
              }
              
              if(auth){
                    if(req.headers.auth!==auth){
                                                                                request.log(req);
                          unauthorised(req,res);
                          return;
                    }
              }
              
              var mode      = req.headers.mode;
              
              var handled   = true;
              switch(mode){
              
                case 'connect'      :
                                      connect(req,res);
                                      break;
                case 'disconnect'   :
                                      disconnect(req,res);
                                      break;
                case 'status'       :
                                      status(req,res);
                                      break;
                                      
                default             : handled   = false;
                
              }//switch
              
              if(handled){
                    return;
              }
              
              
              var url               = transform(req.url);
              var {abs:fn,error}    = resolve(url,remote.dir);
              if(error){
                                                                                badreq(req,res,error);
                    return;
              }
              
/*
              var fn    = resolve.req(req);
              if(fn===false){
                                                                                request.log(req);
                    badreq(req,res,'invalid url');
                    return;
              }
*/


                                                                                request.log(req,mode,fn);
              var handled   = true;
              switch(mode){
              
                case 'mkfile'         :
                case 'file.create'    :
                                        file.create(req,res,fn);
                                        break;
                case 'rmfile'         :
                case 'file.delete'    :
                                        file.delete(req,res,fn);
                                        break;
                                        
                case 'download'       :
                case 'load'           :
                case 'file.load'      :
                                        file.load(req,res,fn);
                                        break;
                case 'upload'         :
                case 'save'           :
                case 'file.save'      :
                                        file.save(req,res,fn);
                                        break;
/*
                case 'upload'       :
                                      upload(req,res,fn);
                                      break;
                case 'download'     :
                                      download(req,res,fn);
                                      break;
*/

                case 'rmdir'          :
                case 'dir.delete'     :
                                        dir.delete(req,res,fn);
                                        break;
                case 'mkdir'          :
                case 'dir.create'     :
                                        dir.create(req,res,fn);
                                        break;
                case 'readdir'        :
                case 'dir.read'       :
                                        dir.read(req,res,fn);
                                        break;
                case 'dir-clear'      :
                case 'dir.clear'      :
                                        dir.clear(req,res,fn);
                                        break;
                                        
                                        
                default               : handled   = false;
                
              }//switch
              
              if(handled){
                    return;
              }
              
              unknown(req,res,mode);
              
        }//request
        
        
        request.log   = function(req,mode,fn){
        
              var spc   = [10,20,10,20];
              var str   = [req.method,req.url];
              if(mode){
                    str.push(mode,fn);
              }
              str   = str.map((str,i)=>str.padEnd(spc[i]));
              str   = str.join(' ');
                                                                                console.log(str);
        }//log
        
/*
        resolve.req   = function(req){
        
              var url       = req.url;
              url           = url.slice(1);
              var result    = resolve(url);
              return result;
              
        }//req
*/


        function transform(url){
        
              switch(url){
              
                /*
                case '/'    :
                              url   = '/index.html';
                                                            break;
                */
                
              }//switch
              
              return url;
              
        }//transform
        
        
  //:
  
  
        cors.headers   = function(res){
        
              res.setHeader('access-control-allow-origin','*');
              res.setHeader('access-control-allow-headers','auth,mode,content-type');
              
        }//header
        
        
        function cors(req,res){
        
              cors.headers(res);
              
              if(req.method!=='OPTIONS'){
                    return;
              }
              
              res.end();
              
              return true;
              
        }//cors
        
        
        function notfound(req,res){
        
              cors.headers(res);
              res.writeHead(404);
              res.end(req.url+' not found');
              
        }//notfound
        
        
        function unauthorised(req,res){
        
              cors.headers(res);
              res.writeHead(401);
              res.end('unauthorised');
              
        }//unauthorised
        
        
        function badreq(req,res,reason){
        
              cors.headers(res);
              res.writeHead(400);
              res.end(reason);
              
        }//badreq
        
        
        function unknown(req,res,mode){
        
              cors.headers(res);
              res.writeHead(400);
              res.end(`unknown mode : ${mode}`);
              
        }//unknown
        
        
  //:
  
  
        async function connect(req,res){
        
              if(!client.closed){
                    await client.close();
              }
              
              var body    = '';
              for await(data of req)body   += data;
              var json    = JSON.parse(body);
              
              var {host,port,user,password,secure,verbose}    = json;
              
              params    = {host,port,user,password,secure,verbose}
              if(!user){
                    delete params.user;
              }
                                                                                console.json(params);
              var err;
              try{
                                                                                console.log('connecting',host,port);
                    client.ftp.verbose    = !!verbose;
                    await client.access(params);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                                                                                console.error(err);
                    var error   = err.toString();
                    var str     = JSON.stringify({error});
                    res.writeHead(200);
                    res.end(str);
                    return;
              }
                                                                                console.log('connected');
              var ok    = 'ok';
              var str   = JSON.stringify({ok});
              res.writeHead(200);
              res.end(str);
              
        }//connect
        
        
        async function disconnect(req,res){
                                                                                console.log('disconnect');
              if(client.closed){
                    var ok    = 'not connected';
                    var str   = JSON.stringify({ok});
                    res.writeHead(200);
                    res.end(str);
                    return;
              }
              
              var err;
              
              try{
              
                    await client.close();
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                                                                                console.error(err);
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              var ok    = 'ok';
              var str   = JSON.stringify({ok});
              res.writeHead(200);
              res.end(str);
              
        }//disconnect
        
        
        async function status(req,res){
                                                                                console.log('status');
            var ok    = client.closed ? 'disconnected' : 'connected';
            var str   = JSON.stringify({ok});
            res.writeHead(200);
            res.end(str);
            
        }//status
        
        
  //:
  
  
        function mkfile(req,res,fn){return file.create(req,res,fn)}
        
        file.create   = async function(req,res,fn){
        
              var err;
              try{
              
                    fs.writeFileSync(tmpfile,'');
                    await client.uploadFrom(tmpfile,fn);
                    fs.unlinkSync(tmpfile);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              cors.headers(res);
              res.end('ok');
              
        }//file.create
        
        
        async function rmfile(req,res,fn){return file.delete(req,res,fn)}
        
        file.delete   = async function(req,res,fn){
        
              var err;
              try{
              
                    await client.remove(fn);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              cors.headers(res);
              res.end('ok');
              
        }//file.delete
        
        
        async function load(req,res,fn){return file.load(req,res,fn)}
        
        file.load   = async function(req,res,fn){
        
              if(!await remote.exists(fn)){
                    notfound(req,res);
                    return;
              }
              
              var mime      = getmime(fn);
              
              var err;
              try{
              
                    await client.downloadTo(tmpfile,fn);
                    var stream    = fs.createReadStream(tmpfile);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    var error   = err.toString();
                    badreq(req,res,error);
                    return;
              }//err
              
              cors.headers(res);
              res.writeHead(200,{'content-type':mime});
              stream.pipe(res);
              stream.on('end',()=>fs.unlinkSync(tmpfile));
              
        }//file.load
        
        
        async function save(req,res,fn){return file.save(req,res,fn)}
        
        file.save   = async function(req,res,fn){
        
              var stream    = fs.createWriteStream(tmpfile);
              req.pipe(stream);
              req.on('end',end);
              
              
              async function end(){
              
                    var err;
                    try{
                    
                          await client.uploadFrom(tmpfile,fn);
                          fs.unlinkSync(tmpfile);
                          
                    }//try
                    catch(err2){
                    
                          err   = err2;
                          
                    }//catch
                    if(err){
                          var error   = err.toString();
                          badreq(req,res,error);
                          return;
                    }//err
                    
                    cors.headers(res);
                    res.writeHead(200);
                    res.end();
                    
              }//end
              
        }//file.save
        
        
  //:
  
  
        async function rmdir(req,res,fn){
        
        
              var err;
              try{
              
                    await deldir(fn);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              cors.headers(res);
              res.end('ok');
              
        }//rmdir
        
        
        async function deldir(path){return dir.delete(req,res,fn)}
        
        dir.delete    = async function(req,res,fn){
        
              try{
              
                  var list    = await client.list(path);
                  for(var item of list){
                  
                      var full    = `${path}/${item.name}`;
                      if(item.isDirectory){
                            await deldir(full);
                      }else{
                            await client.remove(full);
                      }
                      
                  }//for
                  
                  await client.removeDir(path);
                                                                                console.log(`Deleted: ${path}`);
              }//try
              catch(err){
              
                                                                                console.error(`Failed to delete ${path}:`,err);
                                                                                
              }//catch
              
        }//dir.delete
        
        
        async function mkdir(req,res,fn){return dir.create(req,res,fn)}
        
        dir.create    = async function(req,res,fn){
        
              var err;
              try{
              
                    await client.ensureDir(fn);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              cors.headers(res);
              res.writeHead(200);
              res.end('ok');
              
        }//dir.create
        
        
        async function readdir(req,res,fn){return dir.read(req,res,fn)}
        
        dir.read    = async function(req,res,fn){
                                                                                console.log('dir.read',fn);
                                                                                
              if(!await remote.exists(fn)){
                    notfound(req,res);
                    return;
              }
                                                                                console.log('ok');
              var dirs    = [];
              var files   = [];
              
              var err;
              try{
              
                    var list    = await client.list(fn);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }
              
              list.forEach(file=>{
              
                    if(file.name=='.' || file.name=='..'){
                          return;
                    }
                    
                    if(file.isDirectory){
                          dirs.push(file.name);
                    }
                    if(file.isFile){
                          files.push(file.name);
                    }
                    
              });
              
              var str   = JSON.stringify({files,dirs});
              
              cors.headers(res);
              res.writeHead(200);
              res.end(str);
              
        }//dir.read
        
        
        async function dirclear(req,res,fn){return dir.clear(req,res,fn)}
        
        dir.clear   = async function(req,res,fn){
                                                                                console.log('dirclear',fn);
              var err;
              try{
              
                    await client.ensureDir(fn);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(err.toString());
                    return;
              }//err
              
              
              var errors    = [];
              var list      = await client.list(fn);
              list.forEach(async file=>{
              
                    if(file.name=='.' || file.name=='..'){
                          return;
                    }
                    
                    var full    = fn+file.name;
                    
                    if(file.isDirectory){
                          deldir(full);
                    }
                    if(file.isFile){
                          var err;
                          try{
                          
                                await client.remove(full);
                                
                          }//try
                          catch(err2){
                          
                                err   = err2;
                                
                          }//catch
                          if(err){
                                errors.push(err);
                          }//err
                    }
                    
              });
              
              
              if(errors.length){
                    var str   = errors.join('\n');
                    cors.headers(res);
                    res.writeHead(400);
                    res.end(str);
                    return;
              }
              
              cors.headers(res);
              res.end('ok');
              
              
        }//dir.clear
        
        
  //:
  
  
        async function stat(full){
        
              var i     = full.lastIndexOf('/');
              var dir   = full.slice(0,i);
              var fn    = full.slice(i+1);
              
              var err;
              try{
              
                    var list    = await client.list(dir);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                    var error   = err.toString();
                    return {error};
              }//err
              
              var file    = list.find(file=>file.name===fn);
              if(!file){
                    var error   = 'not found';
                    return {error};
              }
              return {file};
              
        }//stat
        
        
  //:
  
/*

        async function upload(req,res,fn){
        
              var stream    = fs.createWriteStream(tmpfile);
              req.pipe(stream);
              req.on('end',end);
              
              
              async function end(){
              
                    var err;
                    try{
                    
                          await client.uploadFrom(tmpfile,fn);
                          fs.unlinkSync(tmpfile);
                          
                    }//try
                    catch(err2){
                    
                          err   = err2;
                          
                    }//catch
                    if(err){
                          var error   = err.toString();
                          badreq(req,res,error);
                          return;
                    }//err
                    
                    cors.headers(res);
                    res.writeHead(200);
                    res.end('ok');
                    
              }//end
              
        }//upload
        
        
        async function download(req,res,fn){
        
              if(!await remote.exists(fn)){
                    notfound(req,res);
                    return;
              }
              
              var {file,error}    = await stat(fn);
              if(error){
                    badreq(req,res,error);
                    return;
              }
              
              if(!file.isFile){
                    badreq(req,res,'not file');
                    return;
              }
              
              await client.downloadTo(tmpfile,fn);
              
              var mime      = getmime(fn);
              var stream    = fs.createReadStream(tmpfile);
              
              cors.headers(res);
              res.writeHead(200,{'content-type':mime});
              stream.pipe(res);
              stream.on('end',()=>fs.unlinkSync(tmpfile));
              
        }//download
        
*/


  //:
  
  
        remote.exists   = async function(path){
                                                                                console.log('remote.exists',path);
                                                                                
              if(path.endsWith('/')){
                    path    = path.slice(0,-1);
              }
              
              var i         = path.lastIndexOf('/');
              var dir       = path.slice(0,i+1);
              var fn        = path.slice(i+1);
                                                                                console.log('dir',dir);
                                                                                console.log('fn',fn);
              var list      = await client.list(dir);
              var exists    = list.some(item=>item.name===fn);
                                                                                console.log(exists);
              return exists;
              
        }//exists
        
        
        
  //:
  
  
  
  
  
        function terminal_title(str){
                                                                                console.log(str);
                                                                                console.log();
              var esc   = String.fromCharCode(27);
              var c7    = String.fromCharCode(7);
              var cmd   = `${esc}]0;${str}${c7}`;
              process.stdout.write(cmd);
              
        }//terminal_title
        
        
        
  //:
  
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

//resolve:

20-08-26

*/


        resolve.df    = true
        
        function resolve(requrl,docroot='.'){
                                                                                resolve.df && console.log('=== resolve v3.0 ===');
                                                                                resolve.df && console.log('requrl ... : ',requrl,requrl.length);
                                                                                resolve.df && console.log('docroot .. : ',docroot);
        // ===
        
        
              var err;
              try{
              
                    requrl    = decodeURI(requrl);
                    
              }//try
              catch(err2){
              
                    err   = err2;
                    
              }//catch
              if(err){
                                                                                resolve.df && console.log('error .... : ',err.message);
                    var error   = 'invalid url ( decodeURI )';
                    return {error};
              }
              
              var url   = requrl;
              
              
        // ===
                                                                                /*
                                                                                    theres some annoying errors with \ in the path
                                                                                    windows supports /, so for now restrict to only using /
                                                                                */
              if(url.indexOf('\\')!=-1){
                                                                                resolve.df && console.log('error .... : ','invalid url ( backslash )');
                    var error   = 'invalid url ( backslash )';
                    return {error};
              }
              
              
        // ===
        
        
              url           = url.slice(1);
                                                                                resolve.df && console.log('url ...... : ',url);
              var root      = path.resolve(docroot);
              if(root!='/'){
                    root   += path.sep;
              }
                                                                                resolve.df && console.log('root ..... : ',root);
              var abs     = path.resolve(docroot,url);
              if(requrl.endsWith('/') && requrl.length>1){
                    abs  += '/';
              }
                                                                                resolve.df && console.log('abs ...... : ',abs);
                                                                                
        // ===
        
        
              if(!abs.startsWith(root)){
                                                                                resolve.df && console.log('error .... : ','invalid docroot');
                    var error   = 'invalid docroot';
                    return {error};
              }
              
/*
              if(abs.length>root.length){
                    if(abs[root.length]!=path.sep){
                                                                                resolve.df && console.log('error .... : ','invalid docroot-2');
                          var error   = 'invalid docroot-2';
                          return {error};
                    }
              }
*/



        // ===
        
                                                                                resolve.df && console.log('ok ....... : ',abs);
              return {abs};
              
              
        }//resolve
        
        
        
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

//getmime:

20-08-26

*/


        function getmime(filename){
        
              var list    = {
              
                  // text
                  
                    'txt'       : 'text/plain',
                    'html'      : 'text/html',
                    'htm'       : 'text/html',
                    'css'       : 'text/css',
                    'js'        : 'text/javascript',
                    'json'      : 'application/json',
                    'csv'       : 'text/csv',
                    'xml'       : 'application/xml',
                    'mjs'       : 'text/javascript',
                    'cjs'       : 'text/javascript',
                    'map'       : 'application/json',
                    'wasm'      : 'application/wasm',
                    'manifest'  : 'application/manifest+json',
                    
                    
                  // images
                  
                    'jpg'       : 'image/jpeg',
                    'jpeg'      : 'image/jpeg',
                    'png'       : 'image/png',
                    'gif'       : 'image/gif',
                    'webp'      : 'image/webp',
                    'svg'       : 'image/svg+xml',
                    'ico'       : 'image/x-icon',
                    'bmp'       : 'image/bmp',
                    'tiff'      : 'image/tiff',
                    'avif'      : 'image/avif',
                    'heic'      : 'image/heic',
                    'heif'      : 'image/heif',
                    
                    
                  // audio
                  
                    'mp3'       : 'audio/mpeg',
                    'wav'       : 'audio/wav',
                    'oga'       : 'audio/ogg',
                    'm4a'       : 'audio/mp4',
                    'flac'      : 'audio/flac',
                    'aac'       : 'audio/aac',
                    'opus'      : 'audio/opus',
                    'm3u8'      : 'application/x-mpegURL',
                    
                    
                    
                  // video
                  
                    'mp4'       : 'video/mp4',
                    'webm'      : 'video/webm',
                    'mov'       : 'video/quicktime',
                    'avi'       : 'video/x-msvideo',
                    'mkv'       : 'video/x-matroska',
                    'ogg'       : 'video/ogg',
                    'ogv'       : 'video/ogg',
                    
                    
                  // fonts
                  
                    'woff'      : 'font/woff',
                    'woff2'     : 'font/woff2',
                    'ttf'       : 'font/ttf',
                    'otf'       : 'font/otf',
                    
                    
                  // docs
                  
                    'pdf'       : 'application/pdf',
                    'doc'       : 'application/msword',
                    'docx'      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'xls'       : 'application/vnd.ms-excel',
                    'xlsx'      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'ppt'       : 'application/vnd.ms-powerpoint',
                    'pptx'      : 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    'md'        : 'text/markdown',
                    'odt'       : 'application/vnd.oasis.opendocument.text',
                    'ods'       : 'application/vnd.oasis.opendocument.spreadsheet',
                    
                    
                  // archives
                  
                    'zip'       : 'application/zip',
                    'tar'       : 'application/x-tar',
                    'gz'        : 'application/gzip',
                    'rar'       : 'application/vnd.rar',
                    '7z'        : 'application/x-7z-compressed',
                    
                  // binary
                  
                    'bin'       : 'application/octet-stream',
                    'exe'       : 'application/octet-stream',
                    'dmg'       : 'application/x-apple-diskimage'
                    
                    
              };
              
              var i       = filename.lastIndexOf('.');
              var ext     = filename.slice(i+1);
              
              var def     = 'application/octet-stream';
              var mime    = list[ext]||def
              
              return mime;
              
        }//getmime
        
        
        
        
        
        