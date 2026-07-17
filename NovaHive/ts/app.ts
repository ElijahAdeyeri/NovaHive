// TypeScript source for app.js — kept as reference
type Product = {id:number,title:string,price:number,category:string,image:string};

function readLS<T>(key:string,def:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')||def}catch(e){return def}}
function saveLS(key:string,val:any){localStorage.setItem(key,JSON.stringify(val))}

async function loadProducts():Promise<Product[]>{
  const res = await fetch('data/products.json');
  return res.json();
}

// Remaining functionality mirrors js/app.js; use js/app.js in browser.
