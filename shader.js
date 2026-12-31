// the room: static, colour wave, television, small movements. Units are pixels of the 1672x941 drawing.
export const VS=`attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}`;
export const FS=`precision highp float;varying vec2 v;uniform sampler2D I,M,C;uniform vec4 cam;uniform vec2 px,bars;uniform float t,dive,rad,idx,sw,mot;uniform vec3 cl[3],pl[3];uniform float hasP,hasC;uniform vec2 org,tv;uniform mat3 Q;
uniform vec4 P[3];uniform vec4 X[3];uniform vec4 hd[3];uniform vec4 th[3];uniform vec3 hv;uniform vec4 press;uniform vec4 ey[2];uniform vec2 bl;uniform vec3 st1,st2,st3;uniform vec2 led;
const vec2 S=vec2(1672.,941.);
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float H3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float stat(vec2 p,float f){float row=floor(p.y/7.);float L=2.+floor(H(vec2(row,f))*4.);return H3(vec3(floor((p.x+H(vec2(row,f+7.))*120.)/(4.2*L)),row,f));}
vec3 rp(vec3 a,vec3 b,vec3 c,float l){l=clamp(l,0.,1.);return l<.45?mix(a,b,l/.45):mix(b,c,(l-.45)/.55);}
vec3 pal(vec2 p,float l){vec3 g=vec3(l*.92+.012);vec3 o=hasP>.5?rp(pl[0],pl[1],pl[2],l):g;vec3 n=hasC>.5?rp(cl[0],cl[1],cl[2],l):g;
 float d=distance(p,org)+(H(floor(p/9.))-.5)*130.;return d<rad?n:o;}
float game(vec2 u){u=floor(u*vec2(128.,88.))/vec2(128.,88.);float hz=.46,cv=sin(t*.55)*.35+sin(t*.23)*.2;float g;
 if(u.y<hz){g=.42+.3*u.y;vec2 s=u-vec2(.72-cv*.3,.2);if(dot(s,s*vec2(1.,.5))<.006)g=.95;float mt=hz-.05-.09*N(vec2((u.x+cv*.4)*7.,2.));if(u.y>mt)g=.16;}
 else{float z=1./(u.y-hz+.02),c=.5+cv*pow((1.-u.y)/(1.-hz),2.)*.55,w=.04+(u.y-hz)*.82,x=(u.x-c)/w;float s=step(.5,fract(z*.55+t*2.6));
  g=abs(x)<.5?.2+.03*s:mix(.36,.46,s);if(abs(abs(x)-.5)<.045)g=mix(.12,.95,s);if(abs(x)<.022&&s>.5)g=.9;
  vec2 o=vec2((u.x-(.5+cv*.18))/.075,(u.y-.84)/.06);if(abs(o.x)<1.&&abs(o.y)<1.){g=.78;if(o.y<-.1&&abs(o.x)<.65)g=.08;if(o.y>.45)g=abs(o.x)>.55?.03:.55;if(o.y<-.2&&abs(o.x)>.75)g=.2;}
  float r=fract(t*.21);vec2 e=vec2((u.x-(.5+cv*pow(1.-r,2.)*.55-.12*r))/(.012+.05*r),(u.y-(hz+.03+.42*r*r))/(.01+.045*r));if(abs(e.x)<1.&&abs(e.y)<1.&&r<.85)g=e.y<0.?.05:.68;}
 if(u.y<.12&&u.x<.3&&u.x>.05&&u.y>.06)g=u.x<.05+.25*(.5+.4*sin(t*.55))?.95:.1;return g;}
void main(){vec2 p=cam.xy+v*cam.zw;vec2 q0=v*px;float f=floor(t*11.);
 vec3 uq=Q*vec3(p,1.);vec2 u=uq.xy/uq.z;vec2 ed=abs(u-.5)*2.;bool scr=pow(ed.x,10.)+pow(ed.y,10.)<1.&&uq.z>0.;
 float fl=.8+.2*N(vec2(t*3.1,1.))+.12*sin(t*1.1);
 if(scr){float g=game(u);float wash=stat(p,f);vec3 o=pal(p,g*(.9+.1*sin(p.y*1.7)));
  if(idx>-.5){vec2 w=vec2(.5+(u.x-.5)*.74,u.y);vec3 im=texture2D(C,vec2((idx+clamp(w.x,.003,.997))/3.,w.y)).rgb*(1.05+.07*sin(p.y*1.7));if(H(floor(p/8.)+3.)<smoothstep(.45,1.,sw))o=im;}
  if(H(floor(p/8.)+f)<1.-abs(sw-.35)/.35)o=pal(p,step(.45,wash)*.9);
  float dv=dive;if(H(floor(q0/12.))<dv)o=pal(p,step(.45,stat(q0,f))*.9);
  o*=1.-.5*pow(max(ed.x,ed.y),8.);gl_FragColor=vec4(o,1.);return;}
 vec2 d=vec2(0.);for(int i=0;i<3;i++){vec4 q=P[i],x=X[i];float w=smoothstep(q.y,q.y*.62,abs(p.x-q.x));float up=clamp((q.w-p.y)/(q.w-q.z),0.,1.6);w*=smoothstep(0.,.25,up);
   d.x+=w*x.x*up*up*.6;d.y-=w*x.y*sin(min(up,1.)*1.5708);
   vec4 h=hd[i];vec2 r=(p-h.xy)/h.zw;float hw=smoothstep(1.55,.9,length(r));vec2 pv=vec2(h.x,h.y+h.w);vec2 rr=p-pv;d+=hw*(vec2(-rr.y,rr.x)*x.z+vec2(0.,x.w));
   vec4 k=th[i];float pr=i==0?press.x:(i==1?press.y:press.z);vec2 g1=(p-k.xy)/15.,g2=(p-k.zw)/15.;d.y+=2.6*(exp(-dot(g1,g1))*max(pr,0.)+exp(-dot(g2,g2))*max(-pr,0.));}
 vec2 s=p-d*mot;vec2 uv=s/S;float l=dot(texture2D(I,uv).rgb,vec3(.333));vec3 m=texture2D(M,uv).rgb;
 for(int i=0;i<2;i++){float b=i==0?bl.x:bl.y;if(b>0.){for(int j=0;j<2;j++){vec2 c=j==0?ey[i].xy:ey[i].zw;vec2 r=(s-c)/vec2(14.,8.5);float a=dot(r,r);if(a<1.&&r.y<mix(-1.,1.,b)){float sk=dot(texture2D(I,(i==0?vec2(704.,260.):vec2(1143.,295.))/S).rgb,vec3(.333));l=mix(sk*.93,l,smoothstep(.5,1.,a));}if(b>.6)l=mix(l,.12,smoothstep(.24,.08,abs(r.y-.3+r.x*r.x*.35))*smoothstep(1.,.8,abs(r.x)));}}}
 // the light of the television on everything
 float dl=distance(p,tv)/760.;float li=fl*exp(-dl*dl*1.5);l=l*(.86+.62*li)+.028*li;
 // tea steam
 for(int i=0;i<3;i++){vec3 q=i==0?st1:(i==1?st2:st3);float y=(q.y-p.y)/q.z;if(y>0.&&y<1.){float cx=q.x+(N(vec2(y*3.-t*.7,q.x))-.5)*30.*y;float a=exp(-pow((p.x-cx)/(4.+10.*y),2.))*smoothstep(0.,.15,y)*smoothstep(1.,.3,y)*N(vec2(p.x*.06,y*5.-t*1.1));l+=a*.3*mot;}}
 float id=floor(m.r*255./80.+.5);float h=id<.5?0.:(id<1.5?hv.x:(id<2.5?hv.y:hv.z));float any=max(hv.x,max(hv.y,hv.z));
 if(id>.5)l*=mix(1.,.5,any*(1.-h));
 vec3 c=pal(p,l);
 if(id>.5&&m.b<.5){float cov=m.g>.5?mix(.8,.24,h):mix(.62,0.,h);float n=stat(s,f);float on=step(.45,n);float blk=stat(s+vec2(311.,0.),floor(t*5.5)+40.);if(blk<cov)c=pal(p,mix(.035,mix(.3,.95,clamp(l*1.5,0.,1.)),on)*mix(1.,.6,any*(1.-h)));}
 vec2 lr=p-led;if(dot(lr,lr)<14.)c=pal(p,.98);else c+=pal(p,.8)*.35*exp(-dot(lr,lr)/160.)*(.7+.3*any);
 // sparks of static flying to the screen
 vec2 bp=(floor(p/7.)+.5)*7.;if(sw>0.&&sw<1.&&idx>-.5){float hit=0.;for(int i=0;i<46;i++){float k=float(i),a=H(vec2(k,3.));float q=clamp((sw*1.7-a*.7),0.,1.);if(q>0.&&q<1.){vec2 o=org+vec2(H(vec2(k,5.))-.5,H(vec2(k,6.))-.5)*vec2(210.,300.);vec2 e=mix(o,tv,q*q*(3.-2.*q))-vec2(0.,sin(q*3.14)*(60.+90.*H(vec2(k,8.))));vec2 b=abs(bp-e);if(b.x<10.&&b.y<4.)hit=1.;}}if(hit>.5)c=pal(p,.96);}
 vec2 ex=smoothstep(vec2(-2.),vec2(46.),p)*smoothstep(vec2(-2.),vec2(46.),S-p);c*=mix(1.,ex.x,bars.x)*mix(1.,ex.y,bars.y);
 float dv=dive;if(H(floor(q0/12.))<dv)c=pal(p,step(.45,stat(q0,f))*.9);
 vec2 e=v-.5;c*=1.-.55*dot(e,e)*1.6;gl_FragColor=vec4(c,1.);}`;
