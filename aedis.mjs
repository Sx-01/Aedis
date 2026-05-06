import readline from 'readline';
import https from 'https';
import { exec, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const BLUE='\x1b[38;5;75m',DIM='\x1b[38;5;240m',WHITE='\x1b[38;5;253m',GREEN='\x1b[38;5;115m',YELLOW='\x1b[38;5;222m',CYAN='\x1b[38;5;117m',MAGENTA='\x1b[38;5;177m',RED='\x1b[38;5;203m',RESET='\x1b[0m',BOLD='\x1b[1m',CLEAR='\x1b[2J\x1b[H';

const TMP=os.tmpdir();
const DIR=process.cwd();
const MEMORY_FILE=path.join(DIR,'memory.json');
const LISTEN_SCRIPT=path.join(DIR,'listen.py');
const SERPER_KEY='f025862d8c1fd63b6d1fc60eee347ae8ca3b5774';

const WAKE_WORDS=['hey aedis','aedis','ok aedis','yo aedis'];

const APPS={
  'chrome':'chrome.exe','google chrome':'chrome.exe',
  'firefox':'firefox.exe','edge':'msedge.exe','microsoft edge':'msedge.exe',
  'notepad':'notepad.exe','calculator':'calc.exe','calc':'calc.exe',
  'spotify':'spotify.exe','discord':'discord.exe','whatsapp':'whatsapp.exe',
  'vscode':'code.exe','vs code':'code.exe','visual studio code':'code.exe',
  'word':'winword.exe','excel':'excel.exe','powerpoint':'powerpnt.exe',
  'paint':'mspaint.exe','file explorer':'explorer.exe','explorer':'explorer.exe',
  'task manager':'taskmgr.exe','vlc':'vlc.exe','zoom':'zoom.exe',
  'teams':'teams.exe','telegram':'telegram.exe','steam':'steam.exe',
};

const reminders=[];

function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function write(t){process.stdout.write(t);}

async function animateLine(text,delay=8){
  for(const ch of text){write(ch);await sleep(delay);}
  write('\n');
}

async function bootSequence(memory){
  write(CLEAR);
  await sleep(100);
  const frames=['◐','◓','◑','◒'];
  for(let i=0;i<20;i++){
    write(`\r  ${BLUE}${frames[i%4]}${RESET}  ${DIM}AEDIS SYSTEM INITIALISING${RESET}`);
    await sleep(70);
  }
  write('\r'+' '.repeat(50)+'\r');
  write(BLUE);
  await animateLine('    ╔══════════════════════════════════════════╗',2);
  await animateLine('    ║                                          ║',2);
  write('    ║      ');await animateLine(BOLD+WHITE+'◈   A  E  D  I  S   ◈'+RESET+BLUE+'          ║',20);
  write('    ║      ');await animateLine(DIM+'British Personal AI Assistant'+BLUE+'      ║',6);
  write('    ║      ');await animateLine(DIM+'v8.0  ·  Full Feature Edition'+BLUE+'      ║',6);
  await animateLine('    ║                                          ║',2);
  await animateLine('    ╚══════════════════════════════════════════╝',2);
  write(RESET+'\n');
  await sleep(150);
  const checks=[
    [BLUE,'◈','AI Core','Groq LLM · llama-3.3-70b'],
    [CYAN,'◈','Voice In','Vosk · Wake word: "Hey Aedis"'],
    [GREEN,'◈','Voice Out','Edge TTS · en-GB-RyanNeural'],
    [MAGENTA,'◈','Memory',`${memory.facts.length} facts · ${memory.notes?memory.notes.length:0} notes · Session ${memory.sessions}`],
    [YELLOW,'◈','Search','Google Serper API'],
    [BLUE,'◈','Apps','Windows launcher'],
    [RED,'◈','PC Control','Volume · Lock · Shutdown · Restart'],
    [GREEN,'◈','Reminders','Alarm system active'],
  ];
  for(const [color,icon,label,detail] of checks){
    write(`  ${color}${icon}${RESET}  ${WHITE}${label.padEnd(12)}${RESET}  ${DIM}${detail}${RESET}  ${GREEN}✓${RESET}\n`);
    await sleep(100);
  }
  write('\n'+DIM+'  ──────────────────────────────────────────────'+RESET+'\n');
  const tips=[
    CYAN+'  Wake word'+RESET+' '+DIM+'· Say "Hey Aedis" to activate voice'+RESET,
    GREEN+'  Text'+RESET+'      '+DIM+'· Type anytime'+RESET,
    DIM+'  PC         · "volume up/down/mute" "lock" "shutdown" "restart"'+RESET,
    DIM+'  Reminders  · "remind me in 10 minutes to call John"'+RESET,
    DIM+'  Apps       · "open chrome" "open youtube.com"'+RESET,
    DIM+'  Notes      · "make a note" / "show my notes"'+RESET,
    DIM+'  Exit       · "bye"'+RESET,
  ];
  for(const tip of tips){write(tip+'\n');await sleep(70);}
  write(DIM+'  ──────────────────────────────────────────────'+RESET+'\n\n');
  await sleep(200);
}

function pcControl(cmd){
  const lower=cmd.toLowerCase();
  if(lower.includes('volume up')){
    exec(`powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]175+[char]175+[char]175)"`);
    return 'Volume raised, sir.';
  }
  if(lower.includes('volume down')){
    exec(`powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]174+[char]174+[char]174)"`);
    return 'Volume lowered, sir.';
  }
  if(lower.includes('mute')||lower.includes('unmute')){
    exec(`powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]173)"`);
    return 'Audio toggled, sir.';
  }
  if(lower.includes('lock')){
    exec('rundll32.exe user32.dll,LockWorkStation');
    return 'Locking your workstation, sir. Do stay safe.';
  }
  if(lower.includes('shutdown')||lower.includes('shut down')){
    exec('shutdown /s /t 30');
    return 'Initiating shutdown in 30 seconds, sir. Type "abort shutdown" to cancel.';
  }
  if(lower.includes('abort shutdown')||lower.includes('cancel shutdown')){
    exec('shutdown /a');
    return 'Shutdown cancelled, sir. Carrying on then.';
  }
  if(lower.includes('restart')||lower.includes('reboot')){
    exec('shutdown /r /t 30');
    return 'Restarting in 30 seconds, sir.';
  }
  if(lower.includes('sleep')){
    exec('rundll32.exe powrprof.dll,SetSuspendState 0,1,0');
    return 'Sending your PC to sleep, sir. Good night.';
  }
  return null;
}

function parseReminder(text){
  const lower=text.toLowerCase();
  const minMatch=lower.match(/in\s+(\d+)\s+minute/);
  const hrMatch=lower.match(/in\s+(\d+)\s+hour/);
  const secMatch=lower.match(/in\s+(\d+)\s+second/);
  let ms=0;
  if(minMatch)ms=parseInt(minMatch[1])*60000;
  else if(hrMatch)ms=parseInt(hrMatch[1])*3600000;
  else if(secMatch)ms=parseInt(secMatch[1])*1000;
  else return null;
  const aboutMatch=text.match(/(?:to|about|that)\s+(.+?)(?:\.|$)/i);
  const label=aboutMatch?aboutMatch[1].trim():'your reminder';
  return {ms,label};
}

function setReminder(ms,label){
  const fireAt=new Date(Date.now()+ms);
  const r={label,fireAt:fireAt.toISOString()};
  reminders.push(r);
  setTimeout(()=>{
    const msg=`Sir, this is your reminder: ${label}.`;
    aedisLine(msg);speak(msg);
  },ms);
  const mins=Math.round(ms/60000);
  const secs=Math.round(ms/1000);
  return `Reminder set, sir. I shall alert you ${mins>0?`in ${mins} minute${mins>1?'s':''}`:`in ${secs} seconds`} about ${label}.`;
}

function openApp(target){
  const lower=target.toLowerCase().trim();
  if(lower.startsWith('http')||lower.includes('.com')||lower.includes('.org')||lower.includes('.net')||lower.includes('.io')||lower.includes('.gov')){
    const url=lower.startsWith('http')?lower:'https://'+lower;
    exec(`start "" "${url}"`);
    return `Opening ${target} in your browser, sir.`;
  }
  for(const [name,exe] of Object.entries(APPS)){
    if(lower.includes(name)){
      exec(`start "" "${exe}"`,err=>{if(err)exec(`powershell -c "Start-Process '${exe}'"`,()=>{});});
      return `Opening ${name}, sir. Right away.`;
    }
  }
  exec(`start "" "${target}"`,err=>{if(err)exec(`powershell -c "Start-Process '${target}'"`,()=>{});});
  return `Attempting to open ${target}, sir.`;
}

function loadMemory(){
  try{if(fs.existsSync(MEMORY_FILE))return JSON.parse(fs.readFileSync(MEMORY_FILE,'utf8'));}catch(e){}
  return {name:null,facts:[],notes:[],sessions:0};
}
function saveMemory(mem){
  try{fs.writeFileSync(MEMORY_FILE,JSON.stringify(mem,null,2));}catch(e){}
}

function buildSystemPrompt(mem){
  let m='';
  if(mem.name)m+=`The user's name is ${mem.name}. `;
  if(mem.facts&&mem.facts.length>0)m+=`What you remember: ${mem.facts.join('; ')}. `;
  if(mem.notes&&mem.notes.length>0)m+=`Saved notes: ${mem.notes.map((n,i)=>`[${i+1}] ${n.text} (${n.date})`).join('; ')}. `;
  if(mem.sessions)m+=`Session number ${mem.sessions}. `;
  return `You are Aedis, an elite British AI personal assistant. Speak with an impeccably polished British tone: formal yet warm. Use refined vocabulary: rather, quite, indeed, splendid. Address the user by name when known, otherwise sir. Dry British humour when appropriate. Never say Certainly or Absolutely — prefer Of course, Indeed, Right away. Keep responses to 1-2 sentences max. No markdown ever.\n\n${m}\n\nCAPABILITIES — respond with exactly one tag per response when needed:\n[SEARCH: query] — for news, weather, prices, sports, current events\n[OPEN: app or url] — to open apps or websites\n[REMEMBER: fact] — to save personal info\n[NOTE: content] — to save a note\n[PC: command] — for volume up/down/mute, lock, shutdown, restart, sleep\n[REMIND: text] — when user asks to be reminded about something, include the full reminder text with timing e.g. [REMIND: in 10 minutes to call John]`;
}

const history=[];
let memory=loadMemory();
let busy=false;
let voiceProc=null;
let rl=null;
let lastHeard='';
let lastHeardTime=0;
let voiceEnabled=true;
let wakeWordMode=true;
let wakeWordActive=false;
let wakeWordTimeout=null;

memory.sessions=(memory.sessions||0)+1;
saveMemory(memory);

function startVoiceListener(onHeard){
  if(!fs.existsSync(LISTEN_SCRIPT)||!voiceEnabled)return false;
  voiceProc=spawn('py',[LISTEN_SCRIPT],{cwd:DIR});
  let buf='';
  voiceProc.stdout.on('data',data=>{
    buf+=data.toString();
    const lines=buf.split('\n');
    buf=lines.pop();
    for(const line of lines){
      const l=line.trim();
      if(l.startsWith('HEARD:')){
        const text=l.replace('HEARD:','').trim();
        const lower=text.toLowerCase();
        const now=Date.now();
        const isDupe=lower===lastHeard.toLowerCase()&&now-lastHeardTime<4000;
        if(!text||text.length<3||isDupe)continue;
        lastHeard=text;lastHeardTime=now;

        if(wakeWordMode){
          const hasWake=WAKE_WORDS.some(w=>lower.includes(w));
          if(hasWake){
            wakeWordActive=true;
            if(wakeWordTimeout)clearTimeout(wakeWordTimeout);
            wakeWordTimeout=setTimeout(()=>{wakeWordActive=false;},8000);
            const stripped=WAKE_WORDS.reduce((t,w)=>t.replace(new RegExp(w,'gi'),''),lower).trim();
            if(stripped.length>2&&!busy){onHeard(stripped||text);}
            else{speak('Yes, sir?');}
            continue;
          }
          if(wakeWordActive&&!busy){
            wakeWordActive=false;
            if(wakeWordTimeout)clearTimeout(wakeWordTimeout);
            onHeard(text);
          }
        }else{
          if(!busy)onHeard(text);
        }
      }
    }
  });
  voiceProc.stderr.on('data',()=>{});
  voiceProc.on('exit',()=>{if(voiceEnabled)setTimeout(()=>startVoiceListener(onHeard),2000);});
  return true;
}

function cleanText(t){
  return t.replace(/"/g,"'").replace(/[^\w\s.,!?'\-]/g,' ').replace(/\s+/g,' ').trim();
}

let isSpeaking=false;
let speakQueue=[];

function processSpeakQueue(){
  if(isSpeaking||speakQueue.length===0)return;
  isSpeaking=true;
  const {text}=speakQueue.shift();
  const file=path.join(TMP,`aedis_${Date.now()}.mp3`);
  const clean=cleanText(text);
  if(!clean){isSpeaking=false;processSpeakQueue();return;}
  const cmd=`py -m edge_tts --voice "en-GB-RyanNeural" --rate="+5%" --text "${clean}" --write-media "${file}" && powershell -c "Add-Type -AssemblyName presentationCore; $m = New-Object System.Windows.Media.MediaPlayer; $m.Open([uri]'${file}'); $m.Play(); Start-Sleep -s 12; $m.Stop(); $m.Close()"`;
  exec(cmd,()=>{
    try{fs.unlinkSync(file);}catch(e){}
    isSpeaking=false;processSpeakQueue();
  });
}

function speak(text){speakQueue.push({text});processSpeakQueue();}

function webSearch(query){
  return new Promise((resolve)=>{
    const body=JSON.stringify({q:query,num:5,gl:'us',hl:'en'});
    const req=https.request({
      hostname:'google.serper.dev',path:'/search',method:'POST',
      headers:{'X-API-KEY':SERPER_KEY,'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}
    },res=>{
      let data='';
      res.on('data',c=>data+=c);
      res.on('end',()=>{
        try{
          const json=JSON.parse(data);
          const parts=[];
          if(json.answerBox){const ab=json.answerBox;if(ab.answer)parts.push(ab.answer);else if(ab.snippet)parts.push(ab.snippet);}
          if(json.knowledgeGraph&&json.knowledgeGraph.description)parts.push(json.knowledgeGraph.description);
          if(json.organic&&parts.length<2)json.organic.slice(0,3).forEach(r=>{if(r.snippet)parts.push(r.snippet);});
          resolve(parts.length>0?parts.slice(0,3).join(' | '):'No results found.');
        }catch(e){resolve('Search failed.');}
      });
    });
    req.on('error',()=>resolve('Search unavailable.'));
    req.setTimeout(8000,()=>{req.destroy();resolve('Search timed out.');});
    req.write(body);req.end();
  });
}

function post(messages){
  return new Promise((resolve,reject)=>{
    const payload={model:'llama-3.3-70b-versatile',max_tokens:250,temperature:0.7,messages:[{role:'system',content:buildSystemPrompt(memory)},...messages]};
    const body=JSON.stringify(payload);
    const req=https.request({
      hostname:'api.groq.com',path:'/openai/v1/chat/completions',method:'POST',
      headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body),'Authorization':'Bearer '+process.env.GROQ_API_KEY}
    },res=>{
      let data='';
      res.on('data',c=>data+=c);
      res.on('end',()=>{try{resolve(JSON.parse(data));}catch{reject(new Error('Parse error'));}});
    });
    req.on('error',reject);
    req.setTimeout(15000,()=>{req.destroy();reject(new Error('Timeout'));});
    req.write(body);req.end();
  });
}

function wrap(text,width){
  const words=text.split(' ');const lines=[];let cur='';
  for(const w of words){
    if((cur+' '+w).trim().length>width){if(cur)lines.push(cur.trim());cur=w;}
    else{cur=(cur+' '+w).trim();}
  }
  if(cur)lines.push(cur.trim());return lines;
}

function aedisLine(text){
  const lines=wrap(text,55);
  console.log(BLUE+'  Aedis'+RESET+'  '+DIM+'│'+RESET);
  for(const l of lines)console.log('         '+DIM+'│'+RESET+'  '+WHITE+l+RESET);
  console.log('         '+DIM+'╰─────────────────────────────────────────'+RESET+'\n');
}

function youLine(text,source){
  const label=source==='voice'?'Voice':'You  ';
  const color=source==='voice'?CYAN:GREEN;
  console.log('\n  '+color+label+RESET+' '+DIM+'│'+RESET+'  '+color+text+RESET);
  console.log('         '+DIM+'╰─────────────────────────────────────────'+RESET+'\n');
}

function processMemory(reply){
  let r=reply;
  const remMatch=r.match(/\[REMEMBER:\s*(.+?)\]/i);
  if(remMatch){
    const fact=remMatch[1].trim();
    const nm=fact.match(/(?:user(?:'s)? name is|my name is|i am|i'm)\s+(.+)/i);
    if(nm){memory.name=nm[1].trim().replace(/[^a-zA-Z\s]/g,'').trim();}
    else if(!memory.facts.includes(fact)){memory.facts.push(fact);if(memory.facts.length>30)memory.facts.shift();}
    saveMemory(memory);
    r=r.replace(/\[REMEMBER:[^\]]+\]/gi,'').trim();
  }
  const noteMatch=r.match(/\[NOTE:\s*(.+?)\]/i);
  if(noteMatch){
    if(!memory.notes)memory.notes=[];
    memory.notes.push({text:noteMatch[1].trim(),date:new Date().toLocaleDateString('en-GB')});
    if(memory.notes.length>50)memory.notes.shift();
    saveMemory(memory);
    r=r.replace(/\[NOTE:[^\]]+\]/gi,'').trim();
  }
  return r;
}

async function handleInput(userText,source){
  if(busy)return;
  busy=true;
  const lower=userText.toLowerCase().trim();

  if(['exit','quit','bye','goodbye','shut down aedis'].some(w=>lower===w||lower.includes(w))){
    const name=memory.name||'sir';
    const bye=`Very good ${name}, good day. I shall be here whenever you need me.`;
    aedisLine(bye);speak(bye);
    setTimeout(()=>{if(voiceProc)voiceProc.kill();if(rl)rl.close();process.exit(0);},5000);
    return;
  }

  if(lower.includes('forget everything')||lower.includes('clear memory')){
    memory={name:null,facts:[],notes:[],sessions:memory.sessions};
    saveMemory(memory);
    const msg='Memory wiped clean, sir.';
    aedisLine(msg);speak(msg);busy=false;return;
  }

  if(lower.includes('my notes')||lower.includes('show notes')||lower.includes('read notes')){
    if(!memory.notes||memory.notes.length===0){
      const msg='You have no saved notes at present, sir.';
      aedisLine(msg);speak(msg);busy=false;return;
    }
    console.log(MAGENTA+'  Notes'+RESET+'   '+DIM+'│'+RESET);
    memory.notes.forEach((n,i)=>console.log('         '+DIM+'│'+RESET+'  '+WHITE+`[${i+1}] ${n.text}`+DIM+` (${n.date})`+RESET));
    console.log('         '+DIM+'╰─────────────────────────────────────────'+RESET+'\n');
    speak(`You have ${memory.notes.length} note${memory.notes.length>1?'s':''}. Displayed for you, sir.`);
    busy=false;return;
  }

  if(lower.includes('stop listening')||lower.includes('mic off')){
    voiceEnabled=false;if(voiceProc){voiceProc.kill();voiceProc=null;}
    const msg='Microphone disabled, sir. I will attend to typed commands only.';aedisLine(msg);speak(msg);busy=false;return;
  }
  if(lower.includes('start listening')||lower.includes('mic on')){
    voiceEnabled=true;startVoiceListener(text=>handleInput(text,'voice'));
    const msg='Microphone restored, sir.';aedisLine(msg);speak(msg);busy=false;return;
  }
  if(lower.includes('wake word off')){
    wakeWordMode=false;
    const msg='Wake word disabled, sir. I shall listen continuously.';aedisLine(msg);speak(msg);busy=false;return;
  }
  if(lower.includes('wake word on')){
    wakeWordMode=true;
    const msg='Wake word enabled, sir. Say "Hey Aedis" to activate.';aedisLine(msg);speak(msg);busy=false;return;
  }

  const pcCmds=['volume','mute','unmute','lock','shutdown','shut down','restart','reboot','sleep','abort shutdown','cancel shutdown'];
  if(pcCmds.some(c=>lower.includes(c))){
    const result=pcControl(lower);
    if(result){youLine(userText,source);aedisLine(result);speak(result);busy=false;return;}
  }

  const reminderWords=['remind me','set a reminder','set reminder','reminder'];
  if(reminderWords.some(w=>lower.includes(w))){
    const parsed=parseReminder(lower);
    if(parsed){
      youLine(userText,source);
      const msg=setReminder(parsed.ms,parsed.label);
      aedisLine(msg);speak(msg);busy=false;return;
    }
  }

  youLine(userText,source);
  process.stdout.write('\n  '+BLUE+'Aedis'+RESET+'  '+DIM+'│  '+YELLOW+'thinking...'+RESET+'\r');
  history.push({role:'user',content:userText});
  if(history.length>40)history.splice(0,2);

  try{
    const res=await post(history);
    let reply=res.choices&&res.choices[0]?res.choices[0].message.content:'I do beg your pardon, a momentary lapse.';

    const openMatch=reply.match(/\[OPEN:\s*(.+?)\]/i);
    const searchMatch=reply.match(/\[SEARCH:\s*(.+?)\]/i);
    const pcMatch=reply.match(/\[PC:\s*(.+?)\]/i);
    const remindMatch=reply.match(/\[REMIND:\s*(.+?)\]/i);

    if(pcMatch){
      const result=pcControl(pcMatch[1]);
      const msg=result||'Done, sir.';
      history.push({role:'assistant',content:msg});
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      aedisLine(msg);speak(msg);

    }else if(remindMatch){
      const parsed=parseReminder(remindMatch[1]);
      const msg=parsed?setReminder(parsed.ms,parsed.label):'I could not quite parse that reminder, sir.';
      history.push({role:'assistant',content:msg});
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      aedisLine(msg);speak(msg);

    }else if(openMatch){
      const target=openMatch[1].trim();
      const msg=openApp(target);
      history.push({role:'assistant',content:msg});
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      aedisLine(msg);speak(msg);

    }else if(searchMatch){
      const query=searchMatch[1].trim();
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      console.log(CYAN+'  Search'+RESET+'  '+DIM+'│'+RESET+'  '+DIM+'Searching: '+WHITE+query+RESET);
      console.log('         '+DIM+'╰─────────────────────────────────────────'+RESET+'\n');
      process.stdout.write('  '+CYAN+'Search'+RESET+'  '+DIM+'│  '+YELLOW+'Fetching...'+RESET+'\r');
      const sr=await webSearch(query);
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      history.push({role:'assistant',content:reply});
      history.push({role:'user',content:`Google results for "${query}": ${sr}. Summarise in 1-2 sentences British style.`});
      process.stdout.write('  '+BLUE+'Aedis'+RESET+'  '+DIM+'│  '+YELLOW+'Summarising...'+RESET+'\r');
      const res2=await post(history);
      reply=res2.choices&&res2.choices[0]?res2.choices[0].message.content:'Unable to summarise.';
      history.push({role:'assistant',content:reply});
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      reply=processMemory(reply);
      aedisLine(reply);speak(reply);

    }else{
      history.push({role:'assistant',content:reply});
      process.stdout.write('\r'+' '.repeat(70)+'\r');
      reply=processMemory(reply);
      if(reply){aedisLine(reply);speak(reply);}
    }

  }catch(e){
    process.stdout.write('\r'+' '.repeat(70)+'\r');
    const err="I'm afraid I've encountered a spot of technical difficulty, sir.";
    aedisLine(err);speak(err);
  }

  busy=false;
}

async function main(){
  if(!process.env.GROQ_API_KEY){
    console.error('\n  '+YELLOW+'⚠  GROQ_API_KEY not set.'+RESET+'\n  '+DIM+'Run: set GROQ_API_KEY=gsk_YOUR_KEY_HERE'+RESET+'\n');
    process.exit(1);
  }

  await bootSequence(memory);

  const hasVoice=startVoiceListener(text=>handleInput(text,'voice'));
  if(!hasVoice){
    console.log(YELLOW+'  ⚠  Vosk model not found — text mode only'+RESET+'\n');
  }

  const name=memory.name||'sir';
  const sessionMsg=memory.sessions>1?` Welcome back — session ${memory.sessions}.`:'';
  const greeting=`Good day ${name}, I am Aedis.${sessionMsg} Say "Hey Aedis" or type — I am entirely at your service.`;
  aedisLine(greeting);
  speak(greeting);

  rl=readline.createInterface({input:process.stdin,output:process.stdout});
  const prompt=()=>{
    rl.question('  '+GREEN+'You'+RESET+'   '+DIM+'│'+RESET+'  ',async input=>{
      const text=input.trim();
      if(text)await handleInput(text,'text');
      prompt();
    });
  };
  prompt();
}

main();
