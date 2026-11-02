export const PARTS=Object.freeze([
  {id:'armor',item:'01',name:'Body armor',qty:1,tool:'Panel access',note:'Examine panel seams and visible fasteners.'},
  {id:'sensors',item:'02',name:'Front sensor cluster',qty:1,tool:'Optical inspection',note:'Inspect the recessed lenses and front harness.'},
  {id:'roof',item:'03',name:'Beacon + antenna',qty:1,tool:'Visual inspection',note:'Inspect mounting points and roof cable loops.'},
  {id:'bay',item:'04',name:'Hydraulic service bay',qty:1,tool:'Circuit inspection',note:'Bench circuit and controller layout.'},
  {id:'lh-leg',item:'05',name:'LH leg assembly',qty:1,tool:'Joint inspection',note:'Machine-left side, viewed along its forward axis.'},
  {id:'rh-leg',item:'06',name:'RH leg assembly',qty:1,tool:'Joint inspection',note:'Healthy reference leg for the hold comparison.'},
  {id:'lh-cylinder',item:'07',name:'LH knee actuator',qty:1,tool:'Hold-test fixture',note:'Compare pressure decay and rod travel.'},
  {id:'lh-guard',item:'08',name:'LH knee guard',qty:1,tool:'Guard access',note:'Restore the guard before powered testing.'},
  {id:'pin',item:'09',name:'Illustration retaining pin',qty:1,tool:'Pin support',note:'Retain the pin before reconnecting the bench line.'},
  {id:'seal',item:'10',name:'Actuator sealing surfaces',qty:1,tool:'Section inspection',note:'Exposed by the cylinder section view.'},
  {id:'lh-foot',item:'11',name:'LH foot + ankle',qty:1,tool:'Contact inspection',note:'Split toe shoes, rocker, and ankle links.'},
  {id:'rh-foot',item:'12',name:'RH foot + ankle',qty:1,tool:'Contact inspection',note:'Healthy foot geometry reference.'},
  {id:'rh-cylinder',item:'13',name:'RH knee actuator',qty:1,tool:'Hold-test fixture',note:'Healthy actuator pressure and travel.'},
  {id:'rh-guard',item:'14',name:'RH knee guard',qty:1,tool:'Visual inspection',note:'Healthy reference guard; the repair case concerns the LH actuator.'},
  {id:'lh-hip',item:'15',name:'LH hip pivot',qty:1,tool:'Joint inspection',note:'Thigh rotates about this fixed torso pivot.'},
  {id:'rh-hip',item:'16',name:'RH hip pivot',qty:1,tool:'Joint inspection',note:'Healthy hip geometry reference.'},
  {id:'lh-knee',item:'17',name:'LH knee pivot',qty:1,tool:'Joint inspection',note:'The actuator drives the upper and lower links about this pivot.'},
  {id:'rh-knee',item:'18',name:'RH knee pivot',qty:1,tool:'Joint inspection',note:'Healthy knee geometry reference.'},
  {id:'lh-ankle',item:'19',name:'LH ankle pivot',qty:1,tool:'Contact inspection',note:'Lower-link pivot above the split foot.'},
  {id:'rh-ankle',item:'20',name:'RH ankle pivot',qty:1,tool:'Contact inspection',note:'Healthy ankle geometry reference.'},
  {id:'hydraulics',item:'21',name:'Hydraulic hose runs',qty:2,tool:'Circuit inspection',note:'Service-bay hoses connect the manifold with the leg circuit.'},
  {id:'wiring',item:'22',name:'Controller wiring runs',qty:2,tool:'Harness inspection',note:'Service-bay cable routing between controller and leg harness.'}
]);
export const partInfo=id=>PARTS.find(p=>p.id===id)||PARTS[6];
export const SOURCE_ID='b1cfe66d-d8da-4714-7cce-f71ab86c4b00';
