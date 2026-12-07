export interface LivingInput { dt:number; x:number;y:number; dx:number;dy:number; held:boolean; yaw:number;pitch:number; radius:number; force:number; intensity:number; memory:number; impulse:number; }
export function createLivingMatter(gl:WebGL2RenderingContext,count:number,target:WebGLBuffer){
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 target;
 layout(location=1) in vec3 offset;
 layout(location=2) in vec3 velocity;
 uniform float dt,held,yaw,pitch,radius,force,intensity,memory,impulse;
 uniform vec2 pointer,drag;
 out vec3 nextOffset;out vec3 nextVelocity;
 void main(){
  vec3 localForce=vec3(0.);
  if(held>.5){
  float c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  vec3 p=target+offset;
  vec3 view=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
  view.yz=mat2(cp,sp,-sp,cp)*view.yz;
  vec2 projected=view.xy*4.5/max(1.3,4.5-view.z);
  vec2 d=pointer-projected;
  float distance2=dot(d,d);
  float influence=exp(-distance2/max(.01,radius*radius))*held;
  float core=1.-smoothstep(0.,radius*1.5,sqrt(distance2));
  vec2 direction=d/max(.06,length(d));
  vec2 tangent=vec2(-direction.y,direction.x);
  vec2 action=d*7.+clamp(drag,vec2(-.12),vec2(.12))*38.;
  if(force>.5&&force<1.5)action=direction*14.;
  else if(force<2.5&&force>1.5)action=-direction*18.;
  else if(force<3.5&&force>2.5)action=-direction*28.;
  else if(force<4.5&&force>3.5)action=tangent*15.+d*4.;
  else if(force<5.5&&force>4.5)action=drag*50.+vec2(sin(projected.y*5.),cos(projected.x*5.))*5.;
  else if(force<6.5&&force>5.5)action=vec2(0.,12.);
  else if(force>6.5)action=-projected*12.;
  vec3 f=vec3(action*influence*intensity,0.);
  if(force<.5)f.z=-core*held*intensity*2.4;
  f.yz=mat2(cp,-sp,sp,cp)*f.yz;
  localForce=vec3(f.x*c+f.z*s,f.y,-f.x*s+f.z*c);
  }
  vec3 explosion=vec3(0.);
  if(impulse>0.)explosion=normalize(target+offset+vec3(.0001))*impulse*5.5;
  // Damped spring: more resistance as the material stretches.
  float stretch=dot(offset,offset);
  float stiffness=memory*(mix(15.,9.,held)+min(12.,stretch*5.));
  float damping=mix(2.4,7.8,memory);
  vec3 acceleration=localForce-offset*stiffness;
  float decay=exp(-damping*dt);
  vec3 v=(velocity+explosion)*decay+acceleration*((1.-decay)/max(.001,damping));
  float speed2=dot(v,v);
  if(speed2>36.)v*=6.*inversesqrt(speed2);
  vec3 o=offset+v*dt;
  float extent2=dot(o,o);
  if(extent2>4.84){vec3 n=o*inversesqrt(extent2);o=n*2.2;v-=n*max(0.,dot(v,n));}
  if(held<.5&&impulse<.001&&memory>.9&&dot(o,o)<.000004&&dot(v,v)<.000016){o=vec3(0.);v=vec3(0.);}
  nextVelocity=v;
  nextOffset=o;
  gl_Position=vec4(0.);
 }`;
 const fs=`#version 300 es
 precision mediump float;
 out vec4 color;void main(){color=vec4(0.);}`;
 function shader(type:number,code:string){const s=gl.createShader(type);if(!s)throw Error('Living shader allocation');gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)??'Living shader compile');return s;}
 const program=gl.createProgram();if(!program)throw Error('Living program allocation');
 const v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs);
 gl.attachShader(program,v);gl.attachShader(program,f);gl.transformFeedbackVaryings(program,['nextOffset','nextVelocity'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(program);
 gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)??'Living link');
 const buffers:WebGLBuffer[]=[],vaos:WebGLVertexArrayObject[]=[];
 for(let i=0;i<2;i++){
  const buffer=gl.createBuffer(),vao=gl.createVertexArray();if(!buffer||!vao)throw Error('Living buffer allocation');
  buffers.push(buffer);vaos.push(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(count*6),gl.DYNAMIC_COPY);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,target);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,24,12);
 }
 const tf=gl.createTransformFeedback();if(!tf)throw Error('Living feedback allocation');
 const u=(name:string)=>gl.getUniformLocation(program,name);
 const loc={dt:u('dt'),held:u('held'),yaw:u('yaw'),pitch:u('pitch'),radius:u('radius'),force:u('force'),intensity:u('intensity'),memory:u('memory'),impulse:u('impulse'),pointer:u('pointer'),drag:u('drag')};
 const zero=new Float32Array(count*6);
 let front=0;gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 return {
  step(input:LivingInput){
   gl.useProgram(program);gl.bindVertexArray(vaos[front]);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,tf);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffers[1-front]);
   gl.uniform1f(loc.dt,Math.min(.033,Math.max(0,input.dt)));gl.uniform1f(loc.held,input.held?1:0);gl.uniform1f(loc.yaw,input.yaw);gl.uniform1f(loc.pitch,input.pitch);gl.uniform1f(loc.radius,input.radius);gl.uniform1f(loc.force,input.force);gl.uniform1f(loc.intensity,input.intensity);gl.uniform1f(loc.memory,input.memory);gl.uniform1f(loc.impulse,input.impulse);gl.uniform2f(loc.pointer,input.x,input.y);gl.uniform2f(loc.drag,input.dx,input.dy);
   gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,count);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);
   gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.bindVertexArray(null);front=1-front;
  },
  bind(){gl.bindBuffer(gl.ARRAY_BUFFER,buffers[front]);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,3,gl.FLOAT,false,24,0)},
  reset(){gl.bindVertexArray(null);for(const buffer of buffers){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,zero)}gl.bindBuffer(gl.ARRAY_BUFFER,null)}
 };
}
