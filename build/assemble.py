import re,sys
L=open('build/ref/legacy.js',encoding='utf-8').read().split('\n')
REPL={
 '661-676':[("'Stage details'","'Workflow details'"),("revealGate('Playbook')","revealGate('Solution brief')")],
 '713-779':[("flow.hidden=step.s===0||n===7;","flow.hidden=!!step.cta;"),
   ("Illustrative integration: reader captures tag, application validates event, inventory record updates","Illustrative integration: device captures the scan, application validates it, the record updates"),
   ("<small>Illustrative event flow</small><span>1 · Reader captures tag</span><span>2 · App validates event</span><span>3 · Inventory updates</span>","<small>Illustrative event flow</small><span>1 · Device captures scan</span><span>2 · App validates it</span><span>3 · Record updates</span>"),
   ("Illustrative read activity, not a stock ledger. Repeat reads may refer to the same item.","Illustrative events that show the workflow. Not patient data."),
   ("'Simulated read activity'","'Simulated event log'"),
   ("Simulated read events. Open details to learn what the counters mean","Simulated events. Open details")],
 '801-878':[("var target0=new V3(-8.6,0.8,0);","var target0=new V3(7.5,1,-3.2);"),("setZ(1.5*fit(),target0)","setZ(2.0*fit(),target0)"),("shc.left=-30; shc.right=30","shc.left=-32; shc.right=32")],
 '946-958':[("RFID DEPLOYMENT","HEALTHCARE")],
 '1668-1683':[("stage>0 && !REDUCED","!REDUCED"),("stage>0?'live':''","anyOff()?'':'live'")],
 '403-464':[("'Take the guided tour'","'Take the guided tour'")],
}
def block(m):
    a,b=map(int,m.group(1).split('-')); t='\n'.join(L[a-1:b])
    for x,y in REPL.get(m.group(1),[]):
        if x not in t: sys.exit('replacement not found in %s: %s'%(m.group(1),x[:50]))
        t=t.replace(x,y)
    return t
out=''
for f in ['build/partA.js','build/partC.js']:
    out+=re.sub(r'^//@@ (\d+-\d+)\s*$',block,open(f,encoding='utf-8').read(),flags=re.M)
out=out.replace('-13.75','-14.2').replace('[-14.35,-5.0,.06,4.3]','[-14.8,-5.0,.06,4.3]')
open('src/app/hospital.js','w',encoding='utf-8').write(out)
print(len(out.split('\n')),'lines')
