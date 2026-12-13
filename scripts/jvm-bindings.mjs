// Local adaptation of TraceJVM 0.4.1's createClassImpl. Replace dynamic JS
// compilation with closures so the execution worker can forbid string evaluation.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
export async function installBindings(dir) {
  const original = await readFile(join(dir, 'browser-client.js'), 'utf8')
  const start = original.indexOf('  let arrayMethods =', original.indexOf('function createClassImpl('))
  const end = original.indexOf('  Object.defineProperty(Class3, "name"', start)
  if (start < 0 || end <= start) throw Error('Unsupported Java bridge version')
  const bridge = `  // Arise Arena local CSP adaptation, 2026-12-12
 class Class3 extends BaseHandle {
   get(index){return vm.createThread().readArray(this,index)}
   get length(){return vm.createThread().getArrayLength(this)}
 }
 for (const resolver of [instanceResolver,staticResolver]){
   resolver.flattenCollisions()
   for(const [name,byCount] of resolver.grouped){
     const ctor=name.startsWith('<init>')
     const isStatic=ctor||resolver===staticResolver
     const target=isStatic?Class3:Class3.prototype
     if(['prototype','constructor','length','name'].includes(name))continue
     Object.defineProperty(target,name,{configurable:true,writable:true,value:function(...args){
       const method=byCount.get(args.length)?.[0]
       if(!method)throw new RangeError('Incorrect Java argument count')
       const thread=vm.getActiveThread()
       if(ctor)return thread._runConstructor(method,...args)
       return isStatic?thread._runMethod(method,...args):thread._runMethod(method,this,...args)
     }})
   }
 }
`
  await writeFile(join(dir, 'runner-client.js'), original.slice(0, start) + bridge + original.slice(end))
}
