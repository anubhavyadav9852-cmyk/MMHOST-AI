// Add new questions and answers here. path: panel page ({id} = server ID)
const DISCORD = "https://discord.gg/cb4sr8BRm";
const KB = [
 {title:"Start / Stop", keys:["start","stop","restart","console","command"], path:"/server/{id}", text:"Use the Start, Restart and Stop buttons on the Console page. Type commands in the box at the bottom."},
 {title:"Files", keys:["file","upload","config","properties"], path:"/server/{id}/files", text:"Upload, edit and delete files on the Files page. server.properties is here too."},
 {title:"Plugins / Mods", keys:["plugin","mod","mods"], path:"/server/{id}/files", text:"In Files, open the plugins folder (Paper/Spigot) or mods folder (Forge/Fabric), upload the .jar, then restart the server."},
 {title:"Backups", keys:["backup"], path:"/server/{id}/backups", text:"Open the Backups page and press Create backup."},
 {title:"Database", keys:["database","mysql"], path:"/server/{id}/databases", text:"Create a new MySQL database on the Databases page."},
 {title:"Schedules", keys:["schedule","auto","cron"], path:"/server/{id}/schedules", text:"Use Schedules to set automatic restarts or backups."},
 {title:"Port / IP", keys:["port","ip","network","allocation","address"], path:"/server/{id}/network", text:"The Network page shows your server address and port."},
 {title:"Version / Startup", keys:["version","startup","java","jar"], path:"/server/{id}/startup", text:"Change the server jar, version or Java image on the Startup page (if your panel allows it)."},
 {title:"Subusers", keys:["subuser","friend","permission"], path:"/server/{id}/users", text:"Add a friend on the Users page and give only the permissions they need."},
 {title:"SFTP / Reinstall", keys:["sftp","rename","reinstall"], path:"/server/{id}/settings", text:"Settings has SFTP details, the server name and Reinstall. Take a backup before reinstalling."},
 {title:"Password / 2FA", keys:["password","2fa","account","login"], path:"/account", text:"Change your password, email and two-factor login on the Account page."},
 {title:"Skins", keys:["skin"], text:"Java (official): Launcher → Skins → New skin.\nOffline server: install the SkinsRestorer plugin, then use /skin name\nBedrock: Dressing Room → Classic Skins → Import"},
 {title:"Custom Domain", keys:["domain","cloudflare","dns"], text:"In Cloudflare DNS, add an AAAA record for your IPv6 address and keep the proxy off (DNS only). If the port is not 25565, add an SRV record. Note: IPv4-only players cannot join an IPv6-only server."},
 {title:"Plans", keys:["plan","price","ram","offer"], text:"8GB Premium: ₹349/month, 250% CPU, 40GB NVMe. Ask on Discord for current offers:\n" + DISCORD},
];
