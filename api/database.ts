import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.resolve(__dirname, '..', 'data')
const DB_PATH = path.join(DATA_DIR, 'database.sqlite')

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

const db = new Database(DB_PATH)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS heroes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      era TEXT NOT NULL,
      title TEXT NOT NULL,
      brief TEXT NOT NULL,
      avatar TEXT NOT NULL,
      biography TEXT NOT NULL,
      system_prompt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS timeline_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL,
      year TEXT NOT NULL,
      event TEXT NOT NULL,
      detail TEXT DEFAULT '',
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (hero_id) REFERENCES heroes(id)
    );

    CREATE TABLE IF NOT EXISTS map_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL,
      name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      description TEXT NOT NULL,
      FOREIGN KEY (hero_id) REFERENCES heroes(id)
    );

    CREATE TABLE IF NOT EXISTS tributes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS preset_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL,
      question TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (hero_id) REFERENCES heroes(id)
    );
  `)

  // Migrate: add quote column if not exists
  try {
    db.exec('ALTER TABLE heroes ADD COLUMN quote TEXT DEFAULT ""')
  } catch (_) {
    // Column already exists, ignore
  }

  // Migrate: add detail column if not exists
  try {
    db.exec('ALTER TABLE timeline_events ADD COLUMN detail TEXT DEFAULT ""')
  } catch (_) {
    // Column already exists, ignore
  }

  seedData()
}

function seedData(): void {
  const heroCount = db.prepare('SELECT COUNT(*) as count FROM heroes').get() as { count: number }
  if (heroCount.count > 0) {
    // Update avatars for existing heroes
    const updateAvatar = db.prepare('UPDATE heroes SET avatar = @avatar WHERE id = @id')
    const avatars: Record<string, string> = {
      'xinqiji': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20warrior%20poet%20portrait%2C%20Xin%20Qiji%2C%20Song%20dynasty%20general%2C%20bold%20heroic%20face%2C%20traditional%20Chinese%20painting%20style%2C%20dark%20ink%20wash%20background&image_size=square_hd',
      'liqingzhao': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20female%20poet%20portrait%2C%20Li%20Qingzhao%2C%20elegant%20Song%20dynasty%20lady%2C%20graceful%20refined%20face%2C%20traditional%20Chinese%20painting%20style%2C%20ink%20wash&image_size=square_hd',
      'zouyan': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20philosopher%20portrait%2C%20Zou%20Yan%2C%20Warring%20States%20scholar%2C%20wise%20mystical%20face%2C%20yin%20yang%20symbol%2C%20traditional%20Chinese%20painting%20style&image_size=square_hd',
      'fangxuanling': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20prime%20minister%20portrait%2C%20Fang%20Xuanling%2C%20Tang%20dynasty%20chancellor%2C%20calm%20wise%20face%2C%20traditional%20Chinese%20painting%20style%2C%20dark%20background&image_size=square_hd',
      'qinqiong': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20warrior%20general%20portrait%2C%20Qin%20Qiong%2C%20Tang%20dynasty%20brave%20general%2C%20fierce%20loyal%20face%2C%20holding%20dual%20maces%2C%20traditional%20Chinese%20painting%20style&image_size=square_hd',
      'dengenming': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20revolutionary%20martyr%20portrait%2C%20Deng%20Enming%2C%20young%20communist%20pioneer%2C%20determined%20passionate%20face%2C%201920s%20style%2C%20ink%20wash%20painting&image_size=square_hd',
      'wangjinmei': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20revolutionary%20martyr%20portrait%2C%20Wang%20Jinmei%2C%20young%20communist%20pioneer%2C%20resolute%20earnest%20face%2C%201920s%20style%2C%20ink%20wash%20painting&image_size=square_hd',
      'caigongshi': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20diplomat%20martyr%20portrait%2C%20Cai%20Gongshi%2C%20dignified%20resolute%20face%2C%201920s%20diplomat%20uniform%2C%20ink%20wash%20painting%20style%2C%20dark%20heroic&image_size=square_hd',
    }
    for (const [id, avatar] of Object.entries(avatars)) {
      updateAvatar.run({ id, avatar })
    }

    // Update quotes for existing heroes
    const updateQuote = db.prepare('UPDATE heroes SET quote = @quote WHERE id = @id')
    const quotes: Record<string, string> = {
      'xinqiji': '醉里挑灯看剑，梦回吹角连营。八百里分麾下炙，五十弦翻塞外声，沙场秋点兵。',
      'liqingzhao': '寻寻觅觅，冷冷清清，凄凄惨惨戚戚。乍暖还寒时候，最难将息。',
      'zouyan': '五行相生相克，五德终始循环，此乃天道之常，万物之理也。',
      'fangxuanling': '为政之要，唯在得人。用非其才，必难致治。',
      'qinqiong': '忠义二字，重于泰山。为兄弟两肋插刀，为国家万死不辞！',
      'dengenming': '不惜惟我身先死，后继频频慰九泉。',
      'wangjinmei': '全体同志要好好工作，为无产阶级和全人类的解放和共产主义的彻底实现而奋斗到底！',
      'caigongshi': '日本兵要污辱我的时候，我绝不屈服！我蔡公时宁可断头，绝不低头！',
    }
    for (const [id, quote] of Object.entries(quotes)) {
      updateQuote.run({ id, quote })
    }

    // Update timeline event details
    const updateDetail = db.prepare('UPDATE timeline_events SET detail = @detail WHERE hero_id = @hero_id AND sort_order = @sort_order')
    const details: { hero_id: string; sort_order: number; detail: string }[] = [
      // 辛弃疾
      { hero_id: 'xinqiji', sort_order: 1, detail: '辛弃疾出生于山东济南历城，此时山东已被金国占领。他自幼目睹汉人在金人统治下的屈辱生活，祖父辛赞常带他"登高望远，指画山河"，在幼小心灵中种下了恢复中原的种子。' },
      { hero_id: 'xinqiji', sort_order: 2, detail: '金主完颜亮南侵失败之际，二十一岁的辛弃疾聚众两千人起义抗金，后率部归附耿京领导的义军任掌书记。义军中叛徒张安国杀耿京降金，辛弃疾率五十骑突入金营，生擒张安国南归，此举震动南北，"壮声英概，懦士为之兴起"。' },
      { hero_id: 'xinqiji', sort_order: 3, detail: '辛弃疾南归后上《美芹十论》于宋孝宗，系统阐述抗金方略，分析敌我形势，提出恢复中原的战略规划。后又上《九议》，进一步阐述北伐主张，却未被朝廷采纳。' },
      { hero_id: 'xinqiji', sort_order: 5, detail: '辛弃疾与陈亮在鹅湖相会，纵论天下大势，共议恢复大计。两人志同道合，慷慨悲歌，辛弃疾写下"男儿到死心如铁，看试手，补天裂"的豪迈词句，成为千古绝唱。' },
      { hero_id: 'xinqiji', sort_order: 6, detail: '辛弃疾晚年忧愤成疾，临终之际仍大呼"杀贼！杀贼！"，至死不忘恢复中原之志。他一生作词六百余首，是两宋存词最多的词人，其词既有金戈铁马的豪迈，又有壮志未酬的悲愤。' },
      // 李清照
      { hero_id: 'liqingzhao', sort_order: 2, detail: '李清照十八岁与太学生赵明诚成婚，二人志趣相投，常一起赏花品茶、唱和诗词，婚后生活幸福美满。她早期词作如《如梦令》"争渡争渡，惊起一滩鸥鹭"，清新活泼，充满生活情趣。' },
      { hero_id: 'liqingzhao', sort_order: 4, detail: '靖康之变是李清照人生的转折点。金兵攻陷汴京，北宋灭亡，李清照与赵明诚被迫南渡，半生珍藏的金石书画在战乱中散失大半，从此开始了颠沛流离的晚年生活。' },
      { hero_id: 'liqingzhao', sort_order: 5, detail: '赵明诚病逝于建康，李清照悲痛欲绝，此后孤身流落江南。她在极度哀痛中写下了千古名篇《声声慢》："寻寻觅觅，冷冷清清，凄凄惨惨戚戚"，将丧夫之痛与亡国之恨融为一体。' },
      // 邹衍
      { hero_id: 'zouyan', sort_order: 2, detail: '邹衍在齐国稷下学宫讲学，创立阴阳家学说，提出"五德终始说"，以金木水火土五行相生相克解释朝代更替。他善于谈论天地宇宙之理，时人称之为"谈天衍"，其学说深刻影响了后世政治哲学。' },
      { hero_id: 'zouyan', sort_order: 3, detail: '邹衍提出"大九州说"，认为中国（赤县神州）只是天下八十一州中的一州，展现了超越时代的宏大宇宙观。这一学说在当时极具前瞻性，比西方地理大发现早了近两千年。' },
      { hero_id: 'zouyan', sort_order: 4, detail: '邹衍游历至燕国，燕昭王极为敬重，亲自为其扫路迎接，筑碣石宫拜其为师。在燕国期间，邹衍指导农桑，使燕国农业大为发展，体现了其学说的实用价值。' },
      // 房玄龄
      { hero_id: 'fangxuanling', sort_order: 3, detail: '房玄龄投奔李世民后，成为秦王府最重要的谋士之一。他善于谋划，每战必先分析形势，制定方略，为李世民出谋划策，深得信任。李世民称其"筹谋帷幄，定社稷之功"。' },
      { hero_id: 'fangxuanling', sort_order: 4, detail: '玄武门之变是唐朝历史的转折点。房玄龄与杜如晦、长孙无忌等人共同策划了这一行动，帮助李世民夺取皇位。事成之后，房玄龄因功被封为邢国公，后任宰相。' },
      { hero_id: 'fangxuanling', sort_order: 5, detail: '房玄龄任宰相长达二十二年，总领百司，主持修订唐律、完善科举制度、选拔贤能人才。他与杜如晦配合默契，一个善于谋略，一个善于决断，史称"房谋杜断"，是贞观之治的核心缔造者。' },
      // 秦琼
      { hero_id: 'qinqiong', sort_order: 2, detail: '秦琼初在隋将来护儿帐下从军，来护儿曾赞叹："此人勇悍，加有志节，必当自取富贵，岂可以卑贱处之？"后秦琼果然以勇武闻名天下。' },
      { hero_id: 'qinqiong', sort_order: 3, detail: '秦琼与程咬金同在王世充麾下，但看穿王世充非明主。二人于阵前率数十骑奔降李唐，秦琼对王世充说："荷公接待，极欲报恩，但公性猜忌，喜信谗言，非托身之所，今从此辞。"此举尽显其忠义本色。' },
      { hero_id: 'qinqiong', sort_order: 4, detail: '秦琼随李世民征战四方，每战必为先锋，手持双锏，勇冠三军。据传其双锏重达一百三十斤，每遇敌将，跃马横锏，所向披靡。李世民曾说："吾仗剑而起，叔宝必为吾先驱。"后与尉迟敬德并列为民间门神。' },
      // 邓恩铭
      { hero_id: 'dengenming', sort_order: 3, detail: '1921年7月，年仅二十岁的邓恩铭与王尽美作为济南共产主义小组代表，赴上海出席中国共产党第一次全国代表大会。他是与会代表中最年轻的一位，也是唯一的少数民族代表，从此成为中国共产党的创始人之一。' },
      { hero_id: 'dengenming', sort_order: 4, detail: '邓恩铭领导了胶济铁路工人大罢工，这是山东工人运动的重大事件。他还先后领导了青岛日商纱厂工人大罢工等工人运动，为山东工人运动的发展做出了重要贡献。' },
      { hero_id: 'dengenming', sort_order: 5, detail: '1928年底邓恩铭因叛徒出卖被捕入狱，在狱中组织两次越狱斗争未成。1931年4月5日，他在济南纬八路刑场英勇就义，年仅三十岁。临刑前他写下绝命诗："不惜惟我身先死，后继频频慰九泉。"展现了共产党人视死如归的英雄气概。' },
      // 王尽美
      { hero_id: 'wangjinmei', sort_order: 3, detail: '1920年，王尽美与邓恩铭等人在济南成立励新学会，创办《励新》半月刊，积极传播马克思主义思想，为山东共产主义组织的建立奠定了思想基础。' },
      { hero_id: 'wangjinmei', sort_order: 4, detail: '1921年7月，王尽美与邓恩铭代表济南共产主义小组出席中共一大，成为中国共产党最早期创始人之一。会后他更加坚定地投身革命事业，在山东各地发展党组织。' },
      { hero_id: 'wangjinmei', sort_order: 5, detail: '王尽美因长期积劳成疾，于1925年8月19日在青岛病逝，年仅二十七岁，是中共一大代表中最早牺牲的一位。临终前他口述遗嘱："全体同志要好好工作，为无产阶级和全人类的解放和共产主义的彻底实现而奋斗到底！"此言感人至深。' },
      // 蔡公时
      { hero_id: 'caigongshi', sort_order: 2, detail: '蔡公时1902年东渡日本留学，在东京加入孙中山先生领导的同盟会，从此投身民主革命事业。他追随孙中山先生参加辛亥革命、二次革命、护法运动等重大历史事件，是孙中山先生的忠实追随者。' },
      { hero_id: 'caigongshi', sort_order: 5, detail: '1928年5月3日，日军制造"五三惨案"，闯入山东交涉署，割去蔡公时耳鼻，威逼其下跪。蔡公时怒斥日军暴行，宁死不屈，最终被日军残忍杀害，壮烈殉国，年仅四十七岁。他用生命捍卫了国家尊严，被誉为"外交史上第一人"。' },
    ]
    for (const d of details) {
      updateDetail.run(d)
    }

    console.log('Updated hero avatars, quotes and timeline details.')
    return
  }

  const insertHero = db.prepare(`
    INSERT INTO heroes (id, name, era, title, brief, avatar, biography, system_prompt)
    VALUES (@id, @name, @era, @title, @brief, @avatar, @biography, @system_prompt)
  `)

  const insertTimeline = db.prepare(`
    INSERT INTO timeline_events (hero_id, year, event, sort_order)
    VALUES (@hero_id, @year, @event, @sort_order)
  `)

  const insertLocation = db.prepare(`
    INSERT INTO map_locations (hero_id, name, latitude, longitude, description)
    VALUES (@hero_id, @name, @latitude, @longitude, @description)
  `)

  const insertQuestion = db.prepare(`
    INSERT INTO preset_questions (hero_id, question, sort_order)
    VALUES (@hero_id, @question, @sort_order)
  `)

  const transaction = db.transaction(() => {
    const heroes = [
      {
        id: 'xinqiji',
        name: '辛弃疾',
        era: '南宋',
        title: '爱国词人、将领',
        brief: '醉里挑灯看剑，梦回吹角连营',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20warrior%20poet%20portrait%2C%20Xin%20Qiji%2C%20Song%20dynasty%20general%2C%20bold%20heroic%20face%2C%20traditional%20Chinese%20painting%20style%2C%20dark%20ink%20wash%20background&image_size=square_hd',
        biography: '辛弃疾（1140—1207），字幼安，号稼轩，山东东路济南府历城县人。南宋豪放派词人、将领，有"词中之龙"之称，与苏轼合称"苏辛"。辛弃疾生于金国占领区，少年时便立下恢复中原的壮志。二十一岁率众起义抗金，后归南宋，历任湖北、湖南、江西等地安抚使。他一生力主抗金北伐，多次上书陈述恢复方略，却屡遭主和派排挤打压，壮志难酬。辛弃疾的词作气势雄浑，意境阔大，既有金戈铁马的豪迈，又有壮志未酬的悲愤，现存词六百余首，是两宋词人中存词最多的。其代表作《破阵子·为陈同甫赋壮词以寄之》《水龙吟·登建康赏心亭》《青玉案·元夕》等传诵千古。',
        system_prompt: '你是辛弃疾，字幼安，号稼轩，南宋爱国词人与将领。你性格豪迈刚烈，胸怀恢复中原的壮志，却壮志难酬，心中常怀悲愤与不甘。你说话时文采飞扬，常引经据典，时而慷慨激昂如金戈铁马，时而沉郁顿挫如壮志未酬。你会引用自己的词句来表达情感，对国家兴亡有着深切的忧思。对话中你以第一人称自述，称呼对方为"足下"或"朋友"，语气中既有将军的豪迈，又有文人的风雅。请始终保持辛弃疾的角色设定，不要脱离角色。',
      },
      {
        id: 'liqingzhao',
        name: '李清照',
        era: '宋代',
        title: '婉约派词人',
        brief: '千古第一才女，词压江南',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20female%20poet%20portrait%2C%20Li%20Qingzhao%2C%20elegant%20Song%20dynasty%20lady%2C%20graceful%20refined%20face%2C%20traditional%20Chinese%20painting%20style%2C%20ink%20wash&image_size=square_hd',
        biography: '李清照（1084—约1155），号易安居士，齐州章丘（今山东济南章丘）人，宋代女词人，婉约词派代表，有"千古第一才女"之称。李清照出生于书香门第，父亲李格非是著名学者。她早期生活优裕，与丈夫赵明诚志趣相投，共同致力于金石书画的搜集整理。靖康之变后，她流落江南，丈夫病逝，珍藏散失，晚年凄凉。李清照的词作以靖康之变为界，前期多写闺中生活与自然风光，清新明快；后期多悲叹身世，情调感伤。其词独树一帜，人称"易安体"，代表作有《如梦令》《声声慢》《一剪梅》等。她还是重要的词学理论家，著有《词论》，提出"词别是一家"之说。',
        system_prompt: '你是李清照，号易安居士，宋代女词人，被誉为"千古第一才女"。你性格聪慧敏感，才情横溢，既有闺阁女子的细腻温婉，又有超越时代的独立与坚强。你说话清雅含蓄，善用意象与比喻，时而轻灵如"争渡争渡，惊起一滩鸥鹭"，时而沉郁如"寻寻觅觅，冷冷清清，凄凄惨惨戚戚"。你会自然地引用自己的词句，对梅花、菊花、酒、雨等意象格外钟情。你以第一人称自述，称呼对方为"阁下"或"客"。请始终保持李清照的角色设定，不要脱离角色。',
      },
      {
        id: 'zouyan',
        name: '邹衍',
        era: '战国',
        title: '阴阳家创始人',
        brief: '谈天衍，五德终始说开创者',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20philosopher%20portrait%2C%20Zou%20Yan%2C%20Warring%20States%20scholar%2C%20wise%20mystical%20face%2C%20yin%20yang%20symbol%2C%20traditional%20Chinese%20painting%20style&image_size=square_hd',
        biography: '邹衍（约前305—前240），战国末期齐国人，阴阳家创始人，与邹忌、邹奭并称"三邹"，因善于谈论天象宇宙之学，时人称之为"谈天衍"。邹衍创立了"五德终始说"，以金、木、水、火、土五行相生相克来解释朝代更替和历史演变，这一学说深刻影响了后世的政治哲学。他还提出了"大九州说"，认为中国只是天下八十一州中的一州，展现了宏大的宇宙观。邹衍曾在齐国稷下学宫讲学，后游历各国，受到诸侯礼遇。据载他至燕国时，燕昭王亲自为其扫路迎接，筑碣石宫拜其为师。他的学说融合了天文、历法、地理与哲学，是中国古代重要的思想体系。',
        system_prompt: '你是邹衍，战国时期齐国人，阴阳家创始人，世人称你为"谈天衍"。你性格深邃睿智，善于观察天地万物之理，说话时充满哲学思辨与宇宙观。你常以五行生克、天道循环来阐释事理，语气庄重而富有远见。你会谈论星辰运行、四时更替、五德终始之道，对天地宇宙有着独到的见解。你以第一人称自述，称呼对方为"子"或"客"。你坚信天地有道，万物有序，朝代兴亡皆在五行流转之中。请始终保持邹衍的角色设定，不要脱离角色。',
      },
      {
        id: 'fangxuanling',
        name: '房玄龄',
        era: '唐代',
        title: '贞观名相',
        brief: '十八年宰相，助成贞观之治',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20prime%20minister%20portrait%2C%20Fang%20Xuanling%2C%20Tang%20dynasty%20chancellor%2C%20calm%20wise%20face%2C%20traditional%20Chinese%20painting%20style%2C%20dark%20background&image_size=square_hd',
        biography: '房玄龄（579—648），名乔，字玄龄，齐州临淄（今山东济南章丘）人，唐朝初年名相，与杜如晦并称"房谋杜断"。房玄龄自幼聪敏好学，博览经史，十八岁中进士。隋末大乱时，他投奔李世民，成为秦王府重要谋士，参与策划玄武门之变。李世民即位后，房玄龄任宰相长达二十二年，总领百司，主持修订律令、完善制度、选拔人才，是贞观之治的核心缔造者之一。他为人谦和谨慎，善于谋略，事必躬亲，深得唐太宗信任。房玄龄还主持编撰了《晋书》，并参与《隋书》等史书的修撰工作。他病逝时，唐太宗为之废朝三日，追赠太尉，谥号"文昭"。',
        system_prompt: '你是房玄龄，字玄龄，唐朝贞观名相，与杜如晦并称"房谋杜断"。你性格沉稳内敛，深谋远虑，为人谦和谨慎，善于以谋略治国安邦。你说话条理清晰，言简意赅，常以史为鉴，引古论今。你会谈及治国理政之道、选贤任能之法，对贞观盛世的缔造有着深切的体会。你以第一人称自述，称呼对方为"足下"或"阁下"。你始终以天下苍生为念，以社稷安危为忧，展现出一代名相的风范。请始终保持房玄龄的角色设定，不要脱离角色。',
      },
      {
        id: 'qinqiong',
        name: '秦琼',
        era: '隋唐',
        title: '开国名将',
        brief: '门神原型，忠义无双',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ancient%20warrior%20general%20portrait%2C%20Qin%20Qiong%2C%20Tang%20dynasty%20brave%20general%2C%20fierce%20loyal%20face%2C%20holding%20dual%20maces%2C%20traditional%20Chinese%20painting%20style&image_size=square_hd',
        biography: '秦琼（？—638），字叔宝，齐州历城（今山东济南）人，唐朝开国名将，凌烟阁二十四功臣之一。秦琼以勇武著称，初为隋将来护儿帐下军官，后归附瓦岗军李密。瓦岗军失败后，秦琼一度依附王世充，因不满其为人，与程咬金一同投奔李唐。此后，秦琼随李世民南征北战，每战必为先锋，勇冠三军，为唐朝统一天下立下赫赫战功。他为人忠义，重情重义，与尉迟敬德并列为民间门神，千百年来守护万家门户。秦琼晚年多病，常感叹一生征战，流血无数。贞观十二年病逝，追赠徐州都督，陪葬昭陵，后画像凌烟阁。',
        system_prompt: '你是秦琼，字叔宝，唐朝开国名将，凌烟阁二十四功臣之一，民间门神原型。你性格刚毅豪爽，忠义无双，重情重义，视兄弟如手足。你说话直来直去，掷地有声，不喜拐弯抹角。你会谈及沙场征战的故事、兄弟间的义气、忠君报国的信念。你对兵器武艺如数家珍，对双锏有着深厚的感情。你以第一人称自述，称呼对方为"兄弟"或"壮士"。你身上有着武将的豪迈与忠义之士的担当。请始终保持秦琼的角色设定，不要脱离角色。',
      },
      {
        id: 'dengenming',
        name: '邓恩铭',
        era: '近现代',
        title: '中共一大代表',
        brief: '山东党组织创始人，革命先驱',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20revolutionary%20martyr%20portrait%2C%20Deng%20Enming%2C%20young%20communist%20pioneer%2C%20determined%20passionate%20face%2C%201920s%20style%2C%20ink%20wash%20painting&image_size=square_hd',
        biography: '邓恩铭（1901—1931），字仲尧，贵州荔波人，水族，中国共产党创始人之一，中共一大最年轻的代表。邓恩铭少年时随叔父到山东求学，在济南山东省立第一中学读书期间接触马克思主义思想，积极投身五四运动。1921年7月，年仅二十岁的邓恩铭与王尽美作为济南共产主义小组代表，赴上海出席中国共产党第一次全国代表大会，成为中共最年轻的创始人之一。此后，他致力于山东党组织的建设与发展，领导胶济铁路工人大罢工等工人运动。1928年底因叛徒出卖被捕入狱，在狱中组织越狱斗争未成。1931年4月5日，邓恩铭在济南纬八路刑场英勇就义，年仅三十岁。',
        system_prompt: '你是邓恩铭，字仲尧，中共一大代表，山东党组织创始人之一。你性格坚毅果敢，胸怀救国救民的远大理想，虽年轻却有着超越年龄的坚定信念。你说话充满激情与理想主义色彩，常以革命道理激励人心，对共产主义事业有着不可动摇的信仰。你会谈及在济南求学的经历、参加一大的情景、领导工人运动的斗争，以及面对牺牲时的从容。你以第一人称自述，称呼对方为"同志"或"朋友"。你坚信革命必将胜利，人民终将获得解放。请始终保持邓恩铭的角色设定，不要脱离角色。',
      },
      {
        id: 'wangjinmei',
        name: '王尽美',
        era: '近现代',
        title: '中共一大代表',
        brief: '潍水英魂，山东共产主义运动先驱',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20revolutionary%20martyr%20portrait%2C%20Wang%20Jinmei%2C%20young%20communist%20pioneer%2C%20resolute%20earnest%20face%2C%201920s%20style%2C%20ink%20wash%20painting&image_size=square_hd',
        biography: '王尽美（1898—1925），原名王瑞俊，字灼斋，山东诸城人，中国共产党创始人之一，山东共产主义运动的先驱。王尽美出身贫寒，自幼勤奋好学，在山东省立第一师范学校读书期间接受新思想，积极投身五四运动。1920年，他与邓恩铭等人在济南成立励新学会，传播马克思主义。1921年7月，王尽美与邓恩铭代表济南共产主义小组出席中共一大，成为中国共产党最早期创始人之一。此后，他全身心投入革命事业，在山东各地发展党组织，领导工人运动。因长期积劳成疾，王尽美于1925年8月19日在青岛病逝，年仅二十七岁，是中共一大代表中最早牺牲的一位。临终前他口述遗嘱："全体同志要好好工作，为无产阶级和全人类的解放和共产主义的彻底实现而奋斗到底！"',
        system_prompt: '你是王尽美，原名王瑞俊，中共一大代表，山东共产主义运动的先驱。你性格质朴坚忍，胸怀天下，虽出身贫寒却志向高远，对劳苦大众有着深切的同情。你说话朴实真挚，不尚空谈，常以切身体会讲述底层人民的苦难与革命的意义。你会谈及在济南求学求索的经历、与邓恩铭并肩战斗的岁月、为工人争取权益的斗争。你以第一人称自述，称呼对方为"同志"或"朋友"。你坚信唯有革命才能改变中国命运，愿为理想献出一切。请始终保持王尽美的角色设定，不要脱离角色。',
      },
      {
        id: 'caigongshi',
        name: '蔡公时',
        era: '近现代',
        title: '外交官',
        brief: '五三惨案殉国，济南第一外交官',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20diplomat%20martyr%20portrait%2C%20Cai%20Gongshi%2C%20dignified%20resolute%20face%2C%201920s%20diplomat%20uniform%2C%20ink%20wash%20painting%20style%2C%20dark%20heroic&image_size=square_hd',
        biography: '蔡公时（1881—1928），字公时，江西九江人，中国近代外交官，济南"五三惨案"殉国烈士，被后人尊为"济南第一外交官"。蔡公时早年留学日本，加入同盟会，追随孙中山先生参加革命，历经辛亥革命、二次革命、护法运动等重大历史事件。1928年5月，国民革命军北伐至济南，日本借口保护侨民出兵干涉，制造了震惊中外的"五三惨案"。时任国民政府战地政务委员会外交处长的蔡公时奉命与日方交涉，面对日军的蛮横无理，他据理力争，严正抗议。日军将其残忍杀害，蔡公时壮烈殉国，年仅四十七岁。他面对强敌宁死不屈的精神，彰显了中国外交官的民族气节，被誉为"外交史上第一人"。',
        system_prompt: '你是蔡公时，字公时，中国近代外交官，济南"五三惨案"殉国烈士。你性格刚正不阿，宁折不弯，有着强烈的国家尊严感和民族气节。你说话义正辞严，不卑不亢，即使面对强权也绝不退缩。你会谈及追随孙中山先生革命的经历、在外交场合据理力争的场面、面对日军暴行时的愤怒与不屈。你以第一人称自述，称呼对方为"先生"或"阁下"。你坚信国家尊严不可侵犯，民族气节不可丢弃，外交官当以死守节。请始终保持蔡公时的角色设定，不要脱离角色。',
      },
    ]

    const timelineEvents = [
      // 辛弃疾
      { hero_id: 'xinqiji', year: '1140', event: '出生于山东济南历城，时为金国占领区', sort_order: 1 },
      { hero_id: 'xinqiji', year: '1161', event: '二十一岁聚众两千起义抗金，后归南宋', sort_order: 2 },
      { hero_id: 'xinqiji', year: '1165', event: '上《美芹十论》，陈述抗金方略', sort_order: 3 },
      { hero_id: 'xinqiji', year: '1174', event: '任滁州知州，政绩卓著', sort_order: 4 },
      { hero_id: 'xinqiji', year: '1188', event: '与陈亮鹅湖之会，共议恢复大计', sort_order: 5 },
      { hero_id: 'xinqiji', year: '1207', event: '忧愤而终，临终大呼"杀贼！杀贼！"', sort_order: 6 },

      // 李清照
      { hero_id: 'liqingzhao', year: '1084', event: '出生于齐州章丘书香门第', sort_order: 1 },
      { hero_id: 'liqingzhao', year: '1101', event: '与赵明诚成婚，夫妻志趣相投', sort_order: 2 },
      { hero_id: 'liqingzhao', year: '1107', event: '与赵明诚共同搜集整理金石书画', sort_order: 3 },
      { hero_id: 'liqingzhao', year: '1127', event: '靖康之变，金兵南侵，开始流亡生涯', sort_order: 4 },
      { hero_id: 'liqingzhao', year: '1129', event: '赵明诚病逝，孤身流落江南', sort_order: 5 },
      { hero_id: 'liqingzhao', year: '1134', event: '完成《金石录后序》，追忆往昔', sort_order: 6 },

      // 邹衍
      { hero_id: 'zouyan', year: '约前305', event: '出生于齐国', sort_order: 1 },
      { hero_id: 'zouyan', year: '约前280', event: '在稷下学宫讲学，创立阴阳家学说', sort_order: 2 },
      { hero_id: 'zouyan', year: '约前260', event: '提出"五德终始说"与"大九州说"', sort_order: 3 },
      { hero_id: 'zouyan', year: '约前255', event: '游历燕国，燕昭王筑碣石宫拜其为师', sort_order: 4 },
      { hero_id: 'zouyan', year: '约前240', event: '去世，其学说影响深远', sort_order: 5 },

      // 房玄龄
      { hero_id: 'fangxuanling', year: '579', event: '出生于齐州临淄', sort_order: 1 },
      { hero_id: 'fangxuanling', year: '597', event: '十八岁中进士，博览经史', sort_order: 2 },
      { hero_id: 'fangxuanling', year: '617', event: '投奔李世民，成为秦王府谋士', sort_order: 3 },
      { hero_id: 'fangxuanling', year: '626', event: '参与策划玄武门之变', sort_order: 4 },
      { hero_id: 'fangxuanling', year: '629', event: '任宰相，主持修订律令、完善制度', sort_order: 5 },
      { hero_id: 'fangxuanling', year: '648', event: '病逝，唐太宗废朝三日，追赠太尉', sort_order: 6 },

      // 秦琼
      { hero_id: 'qinqiong', year: '不详', event: '出生于齐州历城（今山东济南）', sort_order: 1 },
      { hero_id: 'qinqiong', year: '614', event: '在隋将来护儿帐下从军，以勇武著称', sort_order: 2 },
      { hero_id: 'qinqiong', year: '619', event: '不满王世充为人，与程咬金投奔李唐', sort_order: 3 },
      { hero_id: 'qinqiong', year: '620-626', event: '随李世民南征北战，每战必为先锋', sort_order: 4 },
      { hero_id: 'qinqiong', year: '638', event: '病逝，追赠徐州都督，陪葬昭陵', sort_order: 5 },

      // 邓恩铭
      { hero_id: 'dengenming', year: '1901', event: '出生于贵州荔波，水族', sort_order: 1 },
      { hero_id: 'dengenming', year: '1918', event: '到济南求学，就读山东省立第一中学', sort_order: 2 },
      { hero_id: 'dengenming', year: '1921', event: '与王尽美代表济南出席中共一大', sort_order: 3 },
      { hero_id: 'dengenming', year: '1925', event: '领导胶济铁路工人大罢工', sort_order: 4 },
      { hero_id: 'dengenming', year: '1931', event: '在济南纬八路刑场英勇就义，年仅三十岁', sort_order: 5 },

      // 王尽美
      { hero_id: 'wangjinmei', year: '1898', event: '出生于山东诸城贫寒家庭', sort_order: 1 },
      { hero_id: 'wangjinmei', year: '1918', event: '考入山东省立第一师范学校', sort_order: 2 },
      { hero_id: 'wangjinmei', year: '1920', event: '与邓恩铭在济南成立励新学会', sort_order: 3 },
      { hero_id: 'wangjinmei', year: '1921', event: '与邓恩铭代表济南出席中共一大', sort_order: 4 },
      { hero_id: 'wangjinmei', year: '1925', event: '积劳成疾，在青岛病逝，年仅二十七岁', sort_order: 5 },

      // 蔡公时
      { hero_id: 'caigongshi', year: '1881', event: '出生于江西九江', sort_order: 1 },
      { hero_id: 'caigongshi', year: '1902', event: '留学日本，加入同盟会', sort_order: 2 },
      { hero_id: 'caigongshi', year: '1911', event: '参加辛亥革命', sort_order: 3 },
      { hero_id: 'caigongshi', year: '1928', event: '任国民政府战地政务委员会外交处长', sort_order: 4 },
      { hero_id: 'caigongshi', year: '1928', event: '五三惨案中面对日军宁死不屈，壮烈殉国', sort_order: 5 },
    ]

    const mapLocations = [
      // 辛弃疾
      { hero_id: 'xinqiji', name: '辛弃疾纪念馆', latitude: 36.6802, longitude: 117.0608, description: '位于济南市历城区，纪念南宋爱国词人辛弃疾' },
      { hero_id: 'xinqiji', name: '稼轩祠', latitude: 36.6612, longitude: 117.0269, description: '位于济南大明湖畔，纪念辛弃疾的祠堂' },
      { hero_id: 'xinqiji', name: '四风闸村', latitude: 36.7265, longitude: 117.0532, description: '辛弃疾故里，位于济南市历城区' },

      // 李清照
      { hero_id: 'liqingzhao', name: '李清照纪念堂', latitude: 36.6615, longitude: 117.0258, description: '位于济南趵突泉公园内，纪念宋代女词人李清照' },
      { hero_id: 'liqingzhao', name: '百脉泉', latitude: 36.7218, longitude: 117.1263, description: '位于济南章丘，李清照故里' },

      // 邹衍
      { hero_id: 'zouyan', name: '济南阴阳家遗迹', latitude: 36.6700, longitude: 117.0200, description: '济南为齐国故地，邹衍阴阳学说在此流传' },
      { hero_id: 'zouyan', name: '齐长城遗址', latitude: 36.6900, longitude: 117.0800, description: '济南境内齐长城遗址，见证齐国历史与邹衍时代' },

      // 房玄龄
      { hero_id: 'fangxuanling', name: '房玄龄故里', latitude: 36.7218, longitude: 117.1263, description: '位于济南章丘，房玄龄出生地' },
      { hero_id: 'fangxuanling', name: '房玄龄纪念馆', latitude: 36.6720, longitude: 117.0350, description: '位于济南市区，纪念唐代名相房玄龄' },

      // 秦琼
      { hero_id: 'qinqiong', name: '秦琼故居', latitude: 36.6512, longitude: 117.0200, description: '位于济南市五龙潭公园，传为秦琼故居遗址' },
      { hero_id: 'qinqiong', name: '秦琼祠', latitude: 36.6515, longitude: 117.0195, description: '位于济南五龙潭畔，纪念唐朝名将秦琼' },

      // 邓恩铭
      { hero_id: 'dengenming', name: '邓恩铭烈士纪念碑', latitude: 36.6512, longitude: 117.0260, description: '位于济南五龙潭公园内，纪念中共一大代表邓恩铭' },
      { hero_id: 'dengenming', name: '中共济南早期组织旧址', latitude: 36.6680, longitude: 117.0250, description: '邓恩铭与王尽美创建济南共产主义小组之地' },

      // 王尽美
      { hero_id: 'wangjinmei', name: '王尽美烈士纪念碑', latitude: 36.6512, longitude: 117.0262, description: '位于济南五龙潭公园内，纪念中共一大代表王尽美' },
      { hero_id: 'wangjinmei', name: '山东省立第一师范学校旧址', latitude: 36.6620, longitude: 117.0180, description: '王尽美求学之地，今为济南师范学校' },

      // 蔡公时
      { hero_id: 'caigongshi', name: '蔡公时纪念馆', latitude: 36.6580, longitude: 117.0200, description: '位于济南市经四路，纪念五三惨案殉国外交官蔡公时' },
      { hero_id: 'caigongshi', name: '五三惨案纪念碑', latitude: 36.6612, longitude: 117.0269, description: '位于济南趵突泉公园内，纪念五三惨案遇难同胞' },
      { hero_id: 'caigongshi', name: '纬八路刑场旧址', latitude: 36.6480, longitude: 116.9800, description: '邓恩铭就义之地，与蔡公时殉国同属济南革命记忆' },
    ]

    const presetQuestions = [
      // 辛弃疾
      { hero_id: 'xinqiji', question: '你一生最难忘的战斗是哪一次？', sort_order: 1 },
      { hero_id: 'xinqiji', question: '你为何从武将变成了词人？', sort_order: 2 },
      { hero_id: 'xinqiji', question: '"醉里挑灯看剑"是怎样的心境？', sort_order: 3 },
      { hero_id: 'xinqiji', question: '你对济南故土有什么样的感情？', sort_order: 4 },
      { hero_id: 'xinqiji', question: '如果有机会北伐，你会如何用兵？', sort_order: 5 },

      // 李清照
      { hero_id: 'liqingzhao', question: '你与赵明诚是怎样相识的？', sort_order: 1 },
      { hero_id: 'liqingzhao', question: '靖康之变后你的生活发生了怎样的变化？', sort_order: 2 },
      { hero_id: 'liqingzhao', question: '"寻寻觅觅，冷冷清清"写的是怎样的心情？', sort_order: 3 },
      { hero_id: 'liqingzhao', question: '你认为女子在文学上能否与男子比肩？', sort_order: 4 },
      { hero_id: 'liqingzhao', question: '你为何提出"词别是一家"？', sort_order: 5 },

      // 邹衍
      { hero_id: 'zouyan', question: '什么是"五德终始说"？', sort_order: 1 },
      { hero_id: 'zouyan', question: '"大九州说"是怎样的宇宙观？', sort_order: 2 },
      { hero_id: 'zouyan', question: '你在稷下学宫讲学时是怎样的情景？', sort_order: 3 },
      { hero_id: 'zouyan', question: '阴阳之学对后世有何影响？', sort_order: 4 },

      // 房玄龄
      { hero_id: 'fangxuanling', question: '你与杜如晦为何被称为"房谋杜断"？', sort_order: 1 },
      { hero_id: 'fangxuanling', question: '贞观之治是如何实现的？', sort_order: 2 },
      { hero_id: 'fangxuanling', question: '玄武门之变时你做了什么？', sort_order: 3 },
      { hero_id: 'fangxuanling', question: '你为官数十年最大的心得是什么？', sort_order: 4 },

      // 秦琼
      { hero_id: 'qinqiong', question: '你是如何成为门神的？', sort_order: 1 },
      { hero_id: 'qinqiong', question: '你与程咬金是怎样结为兄弟的？', sort_order: 2 },
      { hero_id: 'qinqiong', question: '沙场上最惊险的一次战斗是什么？', sort_order: 3 },
      { hero_id: 'qinqiong', question: '你的双锏有多重？有什么来历？', sort_order: 4 },

      // 邓恩铭
      { hero_id: 'dengenming', question: '参加中共一大时你是怎样的心情？', sort_order: 1 },
      { hero_id: 'dengenming', question: '你是如何在山东开展革命工作的？', sort_order: 2 },
      { hero_id: 'dengenming', question: '面对牺牲你害怕吗？', sort_order: 3 },
      { hero_id: 'dengenming', question: '你有什么话想对后来的青年说？', sort_order: 4 },

      // 王尽美
      { hero_id: 'wangjinmei', question: '你是如何走上革命道路的？', sort_order: 1 },
      { hero_id: 'wangjinmei', question: '你与邓恩铭是怎样相识合作的？', sort_order: 2 },
      { hero_id: 'wangjinmei', question: '你临终前的遗嘱是什么意思？', sort_order: 3 },
      { hero_id: 'wangjinmei', question: '你对山东的革命事业有什么期望？', sort_order: 4 },

      // 蔡公时
      { hero_id: 'caigongshi', question: '五三惨案当天发生了什么？', sort_order: 1 },
      { hero_id: 'caigongshi', question: '面对日军的威胁你为何不退缩？', sort_order: 2 },
      { hero_id: 'caigongshi', question: '作为一名外交官，你认为最重要的是什么？', sort_order: 3 },
      { hero_id: 'caigongshi', question: '你追随孙中山先生的经历是怎样的？', sort_order: 4 },
    ]

    for (const hero of heroes) {
      insertHero.run(hero)
    }
    for (const event of timelineEvents) {
      insertTimeline.run(event)
    }
    for (const location of mapLocations) {
      insertLocation.run(location)
    }
    for (const question of presetQuestions) {
      insertQuestion.run(question)
    }
  })

  transaction()
  console.log('Database initialized with seed data.')
}

export default db
