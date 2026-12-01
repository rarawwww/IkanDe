var $=function(s){return document.querySelector(s)};
var rp=function(n){return (n<0?'-':'')+'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID')};
var uid=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)};
function fmt(d){var m=d.getMonth()+1,x=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(x<10?'0':'')+x}
var today=fmt(new Date());
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nm(i){return i.cat+' · '+i.name+(i.size?' '+i.size:'')}
var tab='lap',mode='d',pd=today,cat='Semua';
function range(){var d=new Date(pd+'T00:00:00');
 if(mode=='d')return[pd,pd,'Harian · '+pd];
 if(mode=='w'){var k=(d.getDay()+6)%7;var a=new Date(d);a.setDate(d.getDate()-k);var b=new Date(a);b.setDate(a.getDate()+6);return[fmt(a),fmt(b),'Mingguan · '+fmt(a)+' s/d '+fmt(b)]}
 var a2=new Date(d.getFullYear(),d.getMonth(),1),b2=new Date(d.getFullYear(),d.getMonth()+1,0);
 return[fmt(a2),fmt(b2),'Bulanan · '+d.toLocaleDateString('id-ID',{month:'long',year:'numeric'})]}
function K(l,v,c){return '<div class="k"><small>'+l+'</small><b class="'+(c||'')+'">'+v+'</b></div>'}
function vLap0(){var r=range(),T=S.tx.filter(function(t){return t.date>=r[0]&&t.date<=r[1]}),E=S.exp.filter(function(e){return e.date>=r[0]&&e.date<=r[1]});
 var jual=0,hpp=0,biaya=0,modalP=0;
 T.forEach(function(t){jual+=t.qty*t.price;hpp+=t.qty*t.cost});
 E.forEach(function(e){if(e.type=='modal')modalP+=e.amt;else biaya+=e.amt});
 var kotor=jual-hpp,bersih=kotor-biaya;
 var stokVal=S.items.reduce(function(a,i){return a+i.qty*i.cost},0);
 var modalAll=S.exp.filter(function(e){return e.type=='modal'}).reduce(function(a,e){return a+e.amt},0);
 var h='<div class="card"><div class="row"><label>Periode<select onchange="mode=this.value;render()"><option value="d"'+(mode=='d'?' selected':'')+'>Harian</option><option value="w"'+(mode=='w'?' selected':'')+'>Mingguan</option><option value="m"'+(mode=='m'?' selected':'')+'>Bulanan</option></select></label><label>Tanggal acuan<input type="date" value="'+pd+'" onchange="pd=this.value||today;render()"></label></div><div class="note">'+r[2]+'</div></div>';
 h+='<div class="grid">'+K('Penjualan',rp(jual))+K('HPP (modal barang terjual)',rp(hpp))+K('Laba kotor',rp(kotor),kotor<0?'neg':'pos')+K('Biaya operasional',rp(biaya))+K('Laba bersih',rp(bersih),bersih<0?'neg':'pos')+K('Setoran modal periode',rp(modalP))+'</div>';
 h+='<div class="grid">'+K('Nilai stok saat ini (harga modal)',rp(stokVal))+K('Total modal tambahan (semua waktu)',rp(modalAll))+'</div>';
 var by={};T.forEach(function(t){var o=by[t.name]||(by[t.name]={q:0,j:0,l:0});o.q+=t.qty;o.j+=t.qty*t.price;o.l+=t.qty*(t.price-t.cost)});
 var rows=Object.keys(by).sort(function(a,b){return by[b].l-by[a].l}).map(function(k){var o=by[k];return '<tr><td>'+esc(k)+'</td><td class="r">'+o.q+'</td><td class="r">'+rp(o.j)+'</td><td class="r '+(o.l<0?'neg':'pos')+'">'+rp(o.l)+'</td></tr>'}).join('');
 h+='<div class="card"><h2>Rincian per produk</h2><div class="tw"><table><tr><th>Produk</th><th class="r">Terjual</th><th class="r">Penjualan</th><th class="r">Laba</th></tr>'+(rows||'<tr><td colspan="4">Belum ada penjualan di periode ini.</td></tr>')+'</table></div></div>';
 var er=E.map(function(e){return '<tr><td>'+e.date+'</td><td>'+(e.type=='modal'?'Modal':'Operasional')+'</td><td>'+esc(e.note)+'</td><td class="r">'+rp(e.amt)+'</td></tr>'}).join('');
 h+='<div class="card"><h2>Biaya &amp; modal periode ini</h2><div class="tw"><table><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th class="r">Jumlah</th></tr>'+(er||'<tr><td colspan="4">Tidak ada.</td></tr>')+'</table></div></div>';
 return h}
function days(){var r=range(),e=mode=='d'?pd:r[1],s=mode=='d'?fmt(new Date(new Date(pd+'T00:00:00').getTime()-6*864e5)):r[0],o=[];
 for(var d=new Date(s+'T00:00:00');fmt(d)<=e;d.setDate(d.getDate()+1))o.push(fmt(d));return o}
function chart(){var D=days(),V=D.map(function(d){var j=0,l=0;S.tx.forEach(function(t){if(t.date==d){j+=t.qty*t.price;l+=t.qty*(t.price-t.cost)}});return[d,j,l]});
 var mx=Math.max(1,Math.max.apply(null,V.map(function(v){return v[1]}))),w=600/V.length,s='';
 V.forEach(function(v,i){var x=i*w+w*.1,h1=v[1]/mx*130,h2=Math.max(0,v[2])/mx*130;
 s+='<rect x="'+x+'" y="'+(150-h1)+'" width="'+w*.8+'" height="'+h1+'" fill="var(--ac)" opacity=".35"/><rect x="'+x+'" y="'+(150-h2)+'" width="'+w*.8+'" height="'+h2+'" fill="var(--ok)"/>';
 if(V.length<=10||i%5==0)s+='<text x="'+(x+w*.4)+'" y="168" font-size="10" text-anchor="middle" fill="var(--mu)">'+v[0].slice(8)+'</text>'});
 return '<div class="card"><h2>Tren penjualan &amp; laba per hari</h2><svg viewBox="0 0 600 175" width="100%"><line x1="0" x2="600" y1="150" y2="150" stroke="var(--br)"/>'+s+'</svg><div class="note">Biru muda = penjualan, hijau = laba. Skala tertinggi '+rp(mx)+'. Mode harian menampilkan 7 hari terakhir.</div></div>'}
function vLap(){var kas=0;S.exp.forEach(function(e){kas+=e.type=='modal'?e.amt:-e.amt});S.tx.forEach(function(t){kas+=t.qty*t.price});S.rs.forEach(function(x){kas-=x.amt});
 var low=S.items.filter(function(i){return i.qty<=5});
 return vLap0()+chart()+'<div class="grid">'+K('Estimasi kas (modal + penjualan − biaya − restock)',rp(kas),kas<0?'neg':'pos')+'</div><div class="card"><h2>Stok menipis (≤ 5)</h2>'+(low.length?low.map(function(i){return esc(nm(i))+' ('+i.qty+')'}).join(', '):'Aman.')+'</div><div class="card"><button class="b" onclick="exportCsv()">Unduh laporan periode ini (CSV/Excel)</button><div class="note">Estimasi kas belum memasukkan nilai stok awal.</div></div>'}
async function exportCsv(){var r=range(),L=[['Tanggal','Produk','Qty','Harga','Total','HPP','Laba']];
 S.tx.filter(function(t){return t.date>=r[0]&&t.date<=r[1]}).forEach(function(t){L.push([t.date,t.name,t.qty,t.price,t.qty*t.price,t.qty*t.cost,t.qty*(t.price-t.cost)])});
 var csv='\ufeff'+L.map(function(l){return l.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(';')}).join('\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='laporan-'+r[0]+'_'+r[1]+'.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}
/* ===== Data layer ===== */
var NAMES=['items','tx','exp','rs'],LBL={items:'Produk',tx:'Penjualan',exp:'Biaya/Modal',rs:'Restock'};
var S={items:[],tx:[],exp:[],rs:[]},T={items:[],tx:[],exp:[],rs:[]},A={items:[],tx:[],exp:[],rs:[]},DB=null,ready=false,sq='';
function byId(a,b){return a.id<b.id?-1:1}
function put(n,o){o.id=o.id||uid();return DB.set(n,o).catch(fail)}
function patch(n,id,o){return DB.update(n,id,o).catch(fail)}
function fail(e){toast('Gagal: '+(e&&e.message||e),1)}
function sub(n){DB.subscribe(n,function(rows){A[n]=rows;S[n]=rows.filter(function(r){return!r.deleted}).sort(byId);T[n]=rows.filter(function(r){return r.deleted});ready=true;render()},function(e){ready=true;render();fail(e)})}
function start(){NAMES.forEach(sub)}
function showLogin(){ready=true;nav();$('#app').innerHTML='<div class="card"><h2>Login</h2><div class="fg"><label>Email<input id="le" type="email"></label><label>Password<input id="lp" type="password"></label></div><button class="b" onclick="doLogin()">Masuk</button></div>'}
function doLogin(){DB.login($('#le').value,$('#lp').value).then(function(){ready=false;render();start()}).catch(fail)}
function seedBox(){return(ready&&DB&&!S.items.length&&!T.items.length)?'<div class="card"><h2>Stok masih kosong</h2><button class="b" onclick="seedItems()">Isi stok awal dari data klien ('+SEED_ITEMS.length+' produk)</button></div>':''}
function seedItems(){if(confirm('Isi '+SEED_ITEMS.length+' produk stok awal?'))SEED_ITEMS.forEach(function(o){put('items',Object.assign({},o))})}
/* ===== Toast & modal ===== */
var tt;
function toast(m,bad,undo){var e=$('#toast');e.innerHTML=esc(m)+(undo?' <button onclick="'+undo+';hideToast()">Urungkan</button>':'');e.className='show'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(hideToast,undo?8000:3000)}
function hideToast(){$('#toast').className=''}
function modal(title,body,ok,fn){$('#modal').innerHTML='<div class="mb"><h2>'+title+'</h2>'+body+'<div class="mf"><button class="g" onclick="closeM()">Batal</button><button class="b" id="mok">'+ok+'</button></div></div>';$('#modal').className='open';$('#mok').onclick=function(){if(fn()!==false)closeM()};var f=$('#modal select,#modal input');if(f)f.focus()}
function closeM(){$('#modal').className=''}
function fld(l,id,v,t,x){return '<label>'+l+'<input id="'+id+'" type="'+(t||'text')+'" value="'+esc(v==null?'':v)+'" '+(x||'')+'></label>'}
function itemOpts(sel,stok){return['Ikan','Cupang','Alat'].map(function(c){return '<optgroup label="'+c+'">'+S.items.filter(function(i){return i.cat==c}).map(function(i){return '<option value="'+i.id+'"'+(i.id==sel?' selected':'')+'>'+esc(nm(i))+(stok?' (stok '+i.qty+')':'')+'</option>'}).join('')+'</optgroup>'}).join('')}
function head(t,s,b){return '<div class="ph"><div><h2>'+t+'</h2><div class="note">'+s+'</div></div>'+(b||'')+'</div>'}
function find(n,id){return A[n].find(function(x){return x.id==id})}
/* ===== Hapus aman (Sampah) ===== */
function stk(id,d){var i=find('items',id);if(i)patch('items',id,{qty:Math.max(0,i.qty+d)})}
function trash(n,id){var o=find(n,id);if(!o)return;if(n=='tx')stk(o.itemId,o.qty);if(n=='rs')stk(o.itemId,-o.qty);patch(n,id,{deleted:true});toast('Dipindah ke Sampah',0,"restore('"+n+"','"+id+"')")}
function restore(n,id){var o=find(n,id);if(!o)return;if(n=='tx')stk(o.itemId,-o.qty);if(n=='rs')stk(o.itemId,o.qty);patch(n,id,{deleted:false});toast('Dipulihkan')}
function purge(n,id){if(confirm('Hapus permanen? Tidak bisa dikembalikan.'))DB.remove(n,id).catch(fail)}
/* ===== Form: produk, restock, penjualan, biaya ===== */
function openItem(id){var i=id?find('items',id):{cat:'Ikan',name:'',size:'',qty:0,cost:0,sell:0};
 modal(id?'Edit produk':'Tambah produk','<div class="fg"><label>Kategori<select id="f1">'+['Ikan','Cupang','Alat'].map(function(c){return '<option'+(c==i.cat?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label>'+fld('Nama','f2',i.name)+fld('Ukuran','f3',i.size)+fld('Stok','f4',i.qty,'number')+fld('Harga modal','f5',i.cost,'number')+fld('Harga jual','f6',i.sell,'number')+'</div>','Simpan',function(){
  var n=$('#f2').value.trim();if(!n){toast('Nama wajib diisi',1);return false}
  put('items',Object.assign({},i,{cat:$('#f1').value,name:n,size:$('#f3').value.trim(),qty:+$('#f4').value||0,cost:+$('#f5').value||0,sell:+$('#f6').value||0}));toast('Produk tersimpan')})}
function openRs(id){modal('Tambah stok (restock)','<div class="fg">'+fld('Tanggal','f1',today,'date')+'<label>Produk<select id="f2">'+itemOpts(id)+'</select></label>'+fld('Jumlah masuk','f3','','number')+fld('Modal per satuan (opsional)','f4','','number')+'</div><div class="note">Kalau modal per satuan diisi, harga modal produk ikut diperbarui.</div>','Simpan',function(){
  var i=find('items',$('#f2').value),q=+$('#f3').value;if(!i||q<1){toast('Isi produk dan jumlah',1);return false}
  var c=+$('#f4').value||i.cost;put('rs',{date:$('#f1').value||today,itemId:i.id,name:nm(i),qty:q,amt:q*c});patch('items',i.id,{qty:i.qty+q,cost:c});toast('Stok bertambah')})}
function fillP(){var i=find('items',$('#f2').value);if(i)$('#f4').value=i.sell||''}
function openSale(){modal('Catat penjualan','<div class="fg">'+fld('Tanggal','f1',today,'date')+'<label>Produk<select id="f2" onchange="fillP()">'+itemOpts(null,1)+'</select></label>'+fld('Jumlah','f3',1,'number','min="1"')+fld('Harga satuan','f4','','number')+'</div><div class="note">Harga terisi otomatis dan boleh diubah kalau ada nego. Stok berkurang otomatis.</div>','Simpan',function(){
  var i=find('items',$('#f2').value),q=+$('#f3').value,p=$('#f4').value;if(!i||q<1||p===''){toast('Isi produk, jumlah, dan harga',1);return false}
  if(q>i.qty&&!confirm('Jumlah melebihi stok ('+i.qty+'). Lanjut?'))return false;
  put('tx',{date:$('#f1').value||today,itemId:i.id,name:nm(i),qty:q,price:+p,cost:i.cost});patch('items',i.id,{qty:i.qty-q});toast('Penjualan tercatat')});fillP()}
function openExp(id){var e=id?find('exp',id):{date:today,type:'op',note:'',amt:''};
 modal(id?'Edit biaya / modal':'Catat biaya / modal','<div class="fg">'+fld('Tanggal','f1',e.date,'date')+'<label>Jenis<select id="f2"><option value="op"'+(e.type=='op'?' selected':'')+'>Biaya operasional (mengurangi laba)</option><option value="modal"'+(e.type=='modal'?' selected':'')+'>Setoran modal (bukan biaya)</option></select></label>'+fld('Keterangan','f3',e.note)+fld('Jumlah (Rp)','f4',e.amt,'number')+'</div>','Simpan',function(){
  var a=+$('#f4').value;if(!(a>0)){toast('Isi jumlah',1);return false}
  put('exp',Object.assign({},e,{date:$('#f1').value||today,type:$('#f2').value,note:$('#f3').value.trim(),amt:a}));toast('Tersimpan')})}
/* ===== Halaman ===== */
function bt(l,f,c){return '<button class="'+(c||'g')+' s" onclick="'+f+'">'+l+'</button>'}
function vJual(){var rows=S.tx.slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,80).map(function(t){return '<tr><td>'+t.date+'</td><td>'+esc(t.name)+'</td><td class="r">'+t.qty+'</td><td class="r">'+rp(t.price)+'</td><td class="r">'+rp(t.qty*t.price)+'</td><td class="ac">'+bt('Hapus',"trash('tx','"+t.id+"')",'d')+'</td></tr>'}).join('');
 return head('Penjualan','Catat setiap ikan atau alat yang terjual. Salah input? Hapus lalu catat ulang.','<button class="b" onclick="openSale()">+ Catat penjualan</button>')+'<div class="card"><div class="tw"><table><tr><th>Tanggal</th><th>Produk</th><th class="r">Qty</th><th class="r">Harga</th><th class="r">Total</th><th></th></tr>'+(rows||'<tr><td colspan="6">Belum ada penjualan.</td></tr>')+'</table></div><div class="note">Menampilkan 80 terbaru.</div></div>'}
function vBiaya(){var rows=S.exp.slice().sort(function(a,b){return a.date<b.date?1:-1}).map(function(e){return '<tr><td>'+e.date+'</td><td>'+(e.type=='modal'?'<span class="tag ok">Modal</span>':'<span class="tag">Operasional</span>')+'</td><td>'+esc(e.note)+'</td><td class="r">'+rp(e.amt)+'</td><td class="ac">'+bt('Edit',"openExp('"+e.id+"')")+bt('Hapus',"trash('exp','"+e.id+"')",'d')+'</td></tr>'}).join('');
 return head('Biaya &amp; Modal','Biaya operasional (listrik, pakan, ongkir) mengurangi laba. Setoran modal tidak dihitung sebagai biaya.','<button class="b" onclick="openExp()">+ Catat biaya / modal</button>')+'<div class="card"><div class="tw"><table><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th class="r">Jumlah</th><th></th></tr>'+(rows||'<tr><td colspan="5">Belum ada catatan.</td></tr>')+'</table></div></div>'}
function stokRows(){var q=sq.toLowerCase();return S.items.filter(function(i){return(cat=='Semua'||i.cat==cat)&&(!q||nm(i).toLowerCase().indexOf(q)>-1)}).map(function(i){return '<tr class="'+(i.qty<=5?'low':'')+'"><td>'+esc(nm(i))+'</td><td class="r">'+i.qty+'</td><td class="r">'+rp(i.cost)+'</td><td class="r">'+(i.sell?rp(i.sell):'<i class="neg">isi harga</i>')+'</td><td class="ac">'+bt('Edit',"openItem('"+i.id+"')")+bt('+ Stok',"openRs('"+i.id+"')")+bt('Hapus',"trash('items','"+i.id+"')",'d')+'</td></tr>'}).join('')||'<tr><td colspan="5">Tidak ada produk.</td></tr>'}
function vStok(){var val=S.items.reduce(function(a,i){return a+i.qty*i.cost},0);
 var chips=['Semua','Ikan','Cupang','Alat'].map(function(c){return '<button class="chip'+(c==cat?' on':'')+'" onclick="cat=\''+c+'\';render()">'+c+'</button>'}).join('');
 var rr=S.rs.slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,30).map(function(x){return '<tr><td>'+x.date+'</td><td>'+esc(x.name)+'</td><td class="r">'+x.qty+'</td><td class="r">'+rp(x.amt)+'</td><td class="ac">'+bt('Hapus',"trash('rs','"+x.id+"')",'d')+'</td></tr>'}).join('');
 return head('Stok produk','Baris kuning = stok ≤ 5. Edit untuk mengubah data, + Stok untuk barang masuk.','<button class="b" onclick="openItem()">+ Tambah produk</button>')+'<div class="card"><div class="tb">'+chips+'<input placeholder="Cari produk…" value="'+esc(sq)+'" oninput="sq=this.value;$(\'#stl\').innerHTML=stokRows()"></div><div class="tw"><table><tr><th>Produk</th><th class="r">Stok</th><th class="r">Modal</th><th class="r">Jual</th><th></th></tr><tbody id="stl">'+stokRows()+'</tbody></table></div><div class="note">Nilai stok (harga modal): '+rp(val)+'</div></div><div class="card"><h2>Riwayat restock</h2><div class="tw"><table><tr><th>Tanggal</th><th>Produk</th><th class="r">Qty</th><th class="r">Biaya</th><th></th></tr>'+(rr||'<tr><td colspan="5">Belum ada.</td></tr>')+'</table></div></div>'}
function trLabel(n,o){return n=='items'?nm(o):n=='tx'?o.name+' ×'+o.qty+' ('+o.date+')':n=='exp'?(o.note||o.type)+' '+rp(o.amt):o.name+' +'+o.qty}
function lastBk(){try{return localStorage.getItem('lastBackup')||''}catch(e){return ''}}
function vCad(){var lb=lastBk(),tr=NAMES.map(function(n){return T[n].map(function(o){return '<tr><td>'+LBL[n]+'</td><td>'+esc(trLabel(n,o))+'</td><td class="ac">'+bt('Pulihkan',"restore('"+n+"','"+o.id+"')")+bt('Hapus permanen',"purge('"+n+"','"+o.id+"')",'d')+'</td></tr>'}).join('')}).join('');
 return head('Cadangan &amp; Sampah','Jaga supaya data tidak hilang.')+'<div class="card"><h2>1. Unduh cadangan</h2><p>Lakukan rutin (misalnya tiap minggu), lalu simpan file-nya di Google Drive atau kirim ke WhatsApp sendiri. Terakhir: <b>'+(lb||'belum pernah')+'</b></p><button class="b" onclick="backup()">Unduh cadangan (.json)</button></div><div class="card"><h2>2. Pulihkan dari cadangan</h2><p>Pilih file cadangan. Data dengan ID yang sama akan ditimpa, data lain tidak dihapus.</p><input type="file" accept=".json" onchange="restoreFile(this)"></div><div class="card"><h2>3. Sampah</h2><p class="note">Yang dihapus masuk ke sini dulu dan bisa dipulihkan kapan saja.</p><div class="tw"><table><tr><th>Jenis</th><th>Data</th><th></th></tr>'+(tr||'<tr><td colspan="3">Sampah kosong.</td></tr>')+'</table></div></div>'+(DB.logout?'<div class="card"><button class="g" onclick="DB.logout().then(function(){location.reload()})">Keluar (logout)</button></div>':'')}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}
function backup(){var d={app:'laporan-ikan',version:1,at:new Date().toISOString()};NAMES.forEach(function(n){d[n]=A[n]});dl('cadangan-laporan-ikan-'+today+'.json',JSON.stringify(d,null,1),'application/json');try{localStorage.setItem('lastBackup',today)}catch(e){}toast('Cadangan diunduh');render()}
function restoreFile(inp){var f=inp.files[0];if(!f)return;var r=new FileReader();r.onload=async function(){try{var d=JSON.parse(r.result);if(d.app!='laporan-ikan')throw new Error('Bukan file cadangan laporan-ikan');
 var n=NAMES.reduce(function(a,k){return a+(d[k]||[]).length},0);if(!confirm('Pulihkan '+n+' data dari cadangan?'))return;
 for(var k of NAMES)for(var o of(d[k]||[]))await DB.set(k,o);toast('Cadangan dipulihkan')}catch(e){fail(e)}inp.value=''};r.readAsText(f)}
function banner(){var lb=lastBk(),dd=lb?Math.floor((new Date(today)-new Date(lb))/864e5):999,loc=CONFIG.backend!='supabase';if(!loc&&dd<7)return '';
 return '<div class="warn">'+(loc?'<b>Mode lokal:</b> data hanya ada di browser ini. ':'')+(dd>=7?(lb?'Terakhir unduh cadangan '+dd+' hari lalu. ':'Belum pernah unduh cadangan. '):'')+'<a href="#" onclick="go(\'cad\');return false">Buka Cadangan</a></div>'}
var TABS=[['lap','📊','Laporan'],['jual','🛒','Penjualan'],['biaya','💰','Biaya'],['stok','📦','Stok'],['cad','🛟','Cadangan']];
function nav(){$('#nav').innerHTML=TABS.map(function(t){return '<button class="'+(tab==t[0]?'on':'')+'" onclick="go(\''+t[0]+'\')"><span>'+t[1]+'</span>'+t[2]+'</button>'}).join('')}
function go(t){tab=t;render();window.scrollTo(0,0)}
function render(){nav();if(!ready){$('#app').innerHTML='<div class="card">Memuat data…</div>';return}
 $('#app').innerHTML=(DB?banner():'<div class="warn">Database tidak tersedia. Cek js/config.js.</div>')+seedBox()+{lap:vLap,jual:vJual,biaya:vBiaya,stok:vStok,cad:vCad}[tab]()}
(async function(){try{DB=createDB(CONFIG)}catch(e){ready=true;render();alert(e.message);return}
 if(DB.login&&!(await DB.hasSession())){showLogin();return}
 start()})();
render();
