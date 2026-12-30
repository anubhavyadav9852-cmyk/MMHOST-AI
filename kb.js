// यहाँ नए सवाल-जवाब जोड़ो। path: पैनल का पेज ({id} = server ID)
const DISCORD = "https://discord.gg/cb4sr8BRm";
const KB = [
 {title:"सर्वर चालू/बंद", keys:["start","stop","restart","console","चालू","बंद","कंसोल","command"], path:"/server/{id}", text:"Console पेज पर Start, Restart, Stop बटन हैं। कमांड नीचे वाले बॉक्स में लिखो।"},
 {title:"फ़ाइलें", keys:["file","upload","config","properties","फ़ाइल","फाइल","अपलोड"], path:"/server/{id}/files", text:"Files पेज पर फ़ाइल अपलोड, एडिट और delete होती है। server.properties भी यहीं है।"},
 {title:"प्लगइन/मॉड", keys:["plugin","mod","प्लगइन","मॉड"], path:"/server/{id}/files", text:"Files में plugins (Paper/Spigot) या mods (Forge/Fabric) फ़ोल्डर खोलो, .jar अपलोड करो, फिर सर्वर restart करो।"},
 {title:"बैकअप", keys:["backup","बैकअप"], path:"/server/{id}/backups", text:"Backups पेज पर Create backup दबाओ।"},
 {title:"डेटाबेस", keys:["database","mysql","डेटाबेस"], path:"/server/{id}/databases", text:"Databases पेज पर नया MySQL database बनाओ।"},
 {title:"Schedule", keys:["schedule","auto","cron","शेड्यूल"], path:"/server/{id}/schedules", text:"Schedules पेज से auto restart या auto backup लगाओ।"},
 {title:"Port/IP", keys:["port","ip","network","allocation","पोर्ट"], path:"/server/{id}/network", text:"Network पेज पर सर्वर का address और port दिखता है।"},
 {title:"Version/Startup", keys:["version","startup","java","jar","वर्शन"], path:"/server/{id}/startup", text:"Startup पेज पर server jar, version या Java image बदलो (जो विकल्प पैनल में खुले हों)।"},
 {title:"Subuser", keys:["subuser","friend","permission","दोस्त"], path:"/server/{id}/users", text:"Users पेज से दोस्त को जोड़ो और सिर्फ़ ज़रूरी permissions दो।"},
 {title:"SFTP/Reinstall", keys:["sftp","rename","reinstall","नाम"], path:"/server/{id}/settings", text:"Settings पेज पर SFTP details, सर्वर का नाम और Reinstall है। Reinstall से पहले backup लो।"},
 {title:"पासवर्ड/2FA", keys:["password","2fa","account","login","पासवर्ड"], path:"/account", text:"Account पेज से password, email और two-factor बदलो।"},
 {title:"स्किन", keys:["skin","स्किन"], text:"Java official: Launcher → Skins → New skin.\nOffline सर्वर: SkinsRestorer प्लगइन, फिर /skin नाम\nBedrock: Dressing Room → Classic Skins → Import"},
 {title:"Custom domain", keys:["domain","cloudflare","dns","डोमेन"], text:"Cloudflare DNS में IPv6 के लिए AAAA record बनाओ और proxy बंद (DNS only) रखो। Port 25565 नहीं है तो SRV record भी जोड़ो। ध्यान दो: सिर्फ़ IPv4 वाले प्लेयर IPv6-only सर्वर से नहीं जुड़ पाएँगे।"},
 {title:"प्लान", keys:["plan","price","ram","offer","प्लान","कीमत"], text:"8GB Premium: ₹349/महीना, CPU 250%, 40GB NVMe। ताज़ा ऑफ़र के लिए Discord पर पूछो:\n" + DISCORD},
];
