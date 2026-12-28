"use strict";
/* Odczyt tekstu ze zdjęcia w telefonie. Tesseract (Apache-2.0, patrz LICENSE-tesseract.txt).
   Działa w osobnym wątku, pobiera tylko pliki z tej strony, a potem traci dostęp do sieci. */
let ready=null;
const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error("brak pliku");return new Uint8Array(await r.arrayBuffer())};
async function start(core){importScripts(core+".js");const[w,d]=await Promise.all([get(core+".wasm"),get("deu.traineddata")]);
 for(const n of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","WebTransport","EventSource","importScripts"])try{Object.defineProperty(self,n,{value:undefined,configurable:false,writable:false})}catch(x){}
 const T=await TesseractCore({wasmBinary:w,print(){},printErr(){}});T.FS.writeFile("deu.traineddata",d);const a=new T.TessBaseAPI();if(a.Init(null,"deu",1))throw Error("odczyt się nie uruchomił");return{T,a}}
onmessage=async e=>{const{id,png,psm,core}=e.data;try{if(core!=="tesseract-core-simd-lstm"&&core!=="tesseract-core-lstm")throw Error("zła nazwa");
 const{T,a}=await(ready=ready||start(core));T.FS.writeFile("/input",new Uint8Array(png));a.SetVariable("tessedit_pageseg_mode",String(psm));a.SetVariable("user_defined_dpi","300");
 if(a.SetImageFile(1,0)===1)throw Error("zły obraz");a.Recognize(null);postMessage({id,text:a.GetUTF8Text()})}catch(x){postMessage({id,err:String(x&&x.message||x)})}};
