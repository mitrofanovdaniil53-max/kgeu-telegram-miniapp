/* Fixture-only lexical wrapper for exact source-pinned visual snippets.
 * No real transport, storage, SDK, auth, provider adapter or submit handler. */
'use strict';(function(){
const R=window.UniRc2Renderer,Q=window.UNIPersonalRoutes;
function reminders(serviceData,today,view,vk){
 const state=view.state,rows=view.rows,pending=view.pending===true,draft=view.draft||{},loading=state==='loading',loaded=state==='ready',error=state==='error'?'Синтетическая ошибка':'',uniR4ReminderUnknown=view.unknown===true,uniR4ReminderReview=view.review===true,oldMarkup=null;
 const fallback=()=>{throw Error('fixture fallback held')};
 const Date=class extends window.Date{constructor(...a){super(...(a.length?a:[today+'T12:00:00Z']))}};
 const isoDate=d=>d.toISOString().slice(0,10),serviceDateKey=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d),serviceSubjectText=s=>s?' · '+s:'';
 /*__UNI_AGENDA__*/
 /*__UNI_REMINDERS__*/
}
function settingsPaint(theme){
 const settings=window.UNIAppearance.view({theme,density:'standard',showTypes:true,showBreaks:true}),getSystemTheme=()=>theme,uniR4WinterCtl=()=>({winter:()=>({enabled:true,motion:false})}),Date={now:()=>window.Date.parse('2027-01-02T08:10:00Z')};
 /*__UNI_THEME__*/
 /*__UNI_WINTERPAINT__*/
 /*__UNI_DENSITY__*/
 syncAppearanceControls();
}
window.UniQAVisualFragments=Object.freeze({reminders,settingsPaint});
})();
