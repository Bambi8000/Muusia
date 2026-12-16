import { Pin, applyStyle } from '../helpers.js';
import { composeEmblem } from '../emblem.js';

export default {
  key:'emblem',name:'Emblem Composer',cat:'duo',
  desc:'Compose a plotter emblem inside a shield, oval, diamond or banner. Connect any drawing or imported SVG to Motif; unconnected uses an original star. Place one to four fitted motifs, rotate them, add a double border and divide the field. Every motif and division is clipped to the actual shape. Keep motif pens preserves source colours; otherwise Motif pen assigns one ink. The separate Boundary output can feed Hatch or Continuous Fill. An empty wired motif stays empty while the frame remains. No online image library or external artwork is loaded.',
  ins:[Pin('paths','Motif'),Pin('style','Style')],outs:[Pin('paths','Drawing'),Pin('paths','Boundary')],
  params:[
    {key:'shape',label:'Shape',type:'select',options:['Shield','Oval','Diamond','Banner'],def:'Shield'},
    {key:'width',label:'Width mm',type:'slider',min:20,max:300,step:1,def:100},
    {key:'height',label:'Height mm',type:'slider',min:20,max:400,step:1,def:120},
    {key:'division',label:'Field division',type:'select',options:['Plain','Per pale','Per fess','Quartered','Saltire'],def:'Plain'},
    {key:'doubleBorder',label:'Double border',type:'check',def:true},
    {key:'copies',label:'Motif copies',type:'slider',min:1,max:4,step:1,def:1},
    {key:'motifSize',label:'Motif size %',type:'slider',min:5,max:150,step:1,def:65},
    {key:'rotate',label:'Motif rotation °',type:'slider',min:-180,max:180,step:1,def:0},
    {key:'keepPens',label:'Keep motif pens',type:'check',def:false},
    {key:'outlinePen',label:'Border pen',type:'pen',def:0},
    {key:'motifPen',label:'Motif pen',type:'pen',def:1,showIf:p=>!p.keepPens},
    {key:'fieldPen',label:'Division pen',type:'pen',def:2,showIf:p=>p.division!=='Plain'},
    {key:'margin',label:'Margin mm',type:'slider',min:0,max:60,step:1,def:12}
  ],
  compute(ins,p,ctx){const [drawing,boundary]=composeEmblem(ins[0],p,ctx);return [applyStyle(drawing,ins[1]),boundary];}
};
