/* Gambar kebun, pendamping, dan ikon latihan. Berkas ada di img/, sumber dan alat potongnya di art/. */
(function(root){
const img=(name,cls='')=>'<img class="'+cls+'" src="img/'+name+'.png" alt="" draggable="false">';
const crops=['akar','daun','bunga'];
const plant=(c,phase,q)=>phase==='grow'?img(crops[c]+'-muda',q<.4?'sprout':'young'):img(crops[c],phase+' '+crops[c]);
const icon=id=>img(id==='jendela'?'monyet':id.split('-')[0]);
root.FarmArt={plant,icon,monkey:img('monyet'),seed:c=>img(crops[c]),
 pets:{uyo:img('uyo','pet-icon'),fox:img('rubah','pet-icon'),owl:img('burung','pet-icon'),turtle:img('kura','pet-icon')}};
})(window);
