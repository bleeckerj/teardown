import {group,box,cylinder,ring} from './parts.js';
import {fastener} from './hardware.js';
export function createSupports(scene,m){
  const root=group(scene);
  for(const side of [-1,1]){
    const x=side*10.8,z=-3.8;
    box(root,[5.7,.5,6.0],m.darkSteel,[x,.32,z]);
    cylinder(root,.8,15.2,m.darkSteel,[x,8.1,z]);cylinder(root,.51,23.8,m.steel,[x,12.55,z]);
    for(const y of [1,15.7,24.6]){cylinder(root,.98,.32,m.black,[x,y,z]);ring(root,.86,.06,m.steel,[x,y+.2,z],[0,1,0]);}
    for(let i=0;i<7;i++)cylinder(root,.09,.08,m.black,[x+.52,17.5+i*.65,z],[1,0,0]);
    box(root,[1.45,2.5,1.6],m.darkSteel,[x,25.85,z]);box(root,[6.5,.5,4.1],m.black,[side*8.8,27.9,-2.3]);
    box(root,[.02,.55,.65],m.yellow,[x+side*.74,25.8,z]);
    fastener(root,m,[x,26.2,z+.9],[0,0,1],.22);
    for(const dx of [-1.8,1.8])for(const dz of [-1.9,1.9])fastener(root,m,[x+dx,.61,z+dz],[0,1,0],.16);
  }return root;
}
