export class World {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.players = new Map(); this.sockets = new Set();
    this.monsters = [
      {id:"slime-1",x:620,y:260,hp:30,maxHp:30},
      {id:"slime-2",x:760,y:390,hp:30,maxHp:30},
      {id:"slime-3",x:450,y:440,hp:30,maxHp:30}
    ];
  }
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket only",{status:426});
    const pair = new WebSocketPair(); const client=pair[0], server=pair[1];
    server.serializeAttachment({id:crypto.randomUUID()}); this.ctx.acceptWebSocket(server); this.sockets.add(server);
    server.send(JSON.stringify({type:"welcome",players:[...this.players.values()],monsters:this.monsters}));
    return new Response(null,{status:101,webSocket:client});
  }
  webSocketMessage(ws,message) {
    let data; try { data=JSON.parse(message); } catch { return; }
    const attachment=ws.deserializeAttachment() || {};
    if(data.type==="join"){
      const p={id:attachment.id,name:String(data.name||"Petualang").slice(0,16),x:180+Math.random()*100,y:180+Math.random()*100,hp:100,level:1};
      ws.serializeAttachment({...attachment,name:p.name}); this.players.set(p.id,p); this.broadcast({type:"state",players:[...this.players.values()],monsters:this.monsters}); return;
    }
    if(data.type==="move"){
      const p=this.players.get(attachment.id); if(!p)return;
      p.x=Math.max(35,Math.min(925,Number(data.x)||p.x)); p.y=Math.max(35,Math.min(565,Number(data.y)||p.y));
      this.broadcast({type:"player_move",player:p}); return;
    }
    if(data.type==="attack"){
      const p=this.players.get(attachment.id); if(!p)return;
      const m=this.monsters.find(v=>v.id===data.monsterId && v.hp>0);
      if(m && Math.hypot(p.x-m.x,p.y-m.y)<90){
        m.hp=Math.max(0,m.hp-10);
        if(m.hp===0){m.respawnAt=Date.now()+7000;p.xp=(p.xp||0)+10;if(p.xp>=50){p.level=(p.level||1)+1;p.xp=0;}}
        this.broadcast({type:"combat",player:p,monsters:this.monsters});
      }
      return;
    }
    if(data.type==="chat"){
      const p=this.players.get(attachment.id); if(!p)return;
      const message=String(data.message||"").trim().slice(0,120);
      if(message)this.broadcast({type:"chat",name:p.name,message});
    }
  }
  webSocketClose(ws){const a=ws.deserializeAttachment()||{};this.players.delete(a.id);this.sockets.delete(ws);this.broadcast({type:"state",players:[...this.players.values()],monsters:this.monsters});}
  webSocketError(ws){this.webSocketClose(ws);}
  alarm(){
    const now=Date.now(); let changed=false;
    for(const m of this.monsters) if(m.hp<=0 && m.respawnAt && now>=m.respawnAt){m.hp=m.maxHp;delete m.respawnAt;changed=true;}
    if(changed)this.broadcast({type:"combat",monsters:this.monsters});
  }
  broadcast(obj){const s=JSON.stringify(obj);for(const ws of this.ctx.getWebSockets()){try{ws.send(s)}catch{}}}
}

export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==="/world"){
      const id=env.WORLD.idFromName("main-world");
      return env.WORLD.get(id).fetch(request);
    }
    if(url.pathname==="/api/health")return Response.json({ok:true,game:"Arunika Online RPG"});
    return env.ASSETS.fetch(request);
  }
};