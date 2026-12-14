var __t=null;
try{__t=localStorage.getItem('ttz-theme');}catch(e){}   // blocked storage still gets the system theme
try{
  if(__t==='dark'||(__t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)){
    document.documentElement.classList.add('dark');
  }
}catch(e){}
