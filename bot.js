import { Client, GatewayIntentBits, PermissionsBitField } from "discord.js";

const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const PREFIX = "?";
const GUILD_ID = process.env.GuildID;
const ROLE1 = process.env.Uyari1Role;
const ROLE2 = process.env.Uyari2Role;

bot.once("ready", () => {
  console.log(`✅ Bot hazır: ${bot.user.tag}`);
});

bot.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === "uyarı") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
      return message.reply("⚠️ Bu komutu kullanmaya yetkin yok.");
    }

    const userId = args[0];
    const reason = args.slice(1).join(" ") || "Sebep belirtilmedi";

    if (!userId) return message.reply("⚠️ Kullanıcı ID girmelisin.");

    const guild = await bot.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) return message.reply("⚠️ Kullanıcı bulunamadı.");

    const hasRole1 = member.roles.cache.has(ROLE1);
    const hasRole2 = member.roles.cache.has(ROLE2);

    try {
      if (!hasRole1 && !hasRole2) {
        // 1. uyarı
        await member.roles.add(ROLE1);
        await member.send(`Merhaba! ${guild.name} sunucusunda ilk uyarınızı aldınız.\nSebep: ${reason}`).catch(() => {});
        message.channel.send(`${member.user.username} adlı kişiye 1. uyarı verildi ✅ (${reason})`);
      } else if (hasRole1 && !hasRole2) {
        // 2. uyarı
        await member.roles.add(ROLE2);
        await member.send(`Merhaba! ${guild.name} sunucusunda ikinci uyarınızı aldınız. Bu son uyarınız.\nSebep: ${reason}`).catch(() => {});
        message.channel.send(`${member.user.username} adlı kişiye 2. uyarı verildi ✅ (${reason})`);
      } else {
        // 3. uyarı
        await member.timeout(7 * 24 * 60 * 60 * 1000, reason); // 1 hafta
        await member.send(`Merhaba! ${guild.name} sunucusunda üçüncü uyarınızı aldınız. Moderatörler sizi inceleyecek.\nSebep: ${reason}`).catch(() => {});
        message.channel.send(`${member.user.username} adlı kişiye 3. uyarı verildi ✅ (${reason})`);
      }
    } catch (err) {
      console.error("Uyarı hatası:", err);
      message.reply("⚠️ Uyarı verilirken hata oluştu.");
    }
  }
});

bot.login(process.env.DISCORD_BOT_TOKEN);
