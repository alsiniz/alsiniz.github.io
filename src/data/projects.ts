export const chromapactBrand={logo:'/images/projects/chromapact-website.svg',socialImage:'https://www.alsiniz.com/images/projects/chromapact-original-image-256.png'} as const;
type Project={name:string;description:string;platform:string;logo:string;color:string;links:{label:string;url:string}[];page?:string};
export const projects:Project[] = [
 {name:'Lysnav',description:'Local control for your IKEA DIRIGERA smart home.',platform:'KDE Plasma / Windows',logo:'/images/projects/lysnav.svg?v=2',color:'blue',page:'/software/lysnav/',links:[{label:'KDE Plasma source',url:'https://github.com/alsiniz/lysnav-plasma'},{label:'Windows source',url:'https://github.com/alsiniz/lysnav-windows'}]},
 {name:'Input Etch',description:'Keyboard and mouse visualization for Linux desktops and OBS.',platform:'Linux / OBS',logo:'/images/projects/inputetch.svg?v=2',color:'mauve',page:'/software/input-etch/',links:[{label:'Source & releases',url:'https://github.com/alsiniz/Input-Etch'}]},
 {name:'Chromapact',description:'Offline-first palette-driven image editing for Android.',platform:'Android / in development',logo:chromapactBrand.logo,color:'green',page:'/software/chromapact/',links:[]}
];
