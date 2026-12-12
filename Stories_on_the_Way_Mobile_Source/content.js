/*
 * 最常修改的内容都在这里。
 * 改信件：letter.zh / letter.en；改问题和照片：questions。
 * zh / en 是中英文；照片路径由 samplePhoto 对应 assets/数字.webp。
 * 默认完整演示，无需账号或后端。连接共享相册请看 README。
 */
window.STORY_DATA = {
  "name": [
    "路上的新故事",
    "Stories on the Way"
  ],
  "firstQuestion": "hat",
  "nfcDelayMs": 1500,
  "language": "en",
  "area": [
    "NYU Tandon · Brooklyn Commons",
    "NYU Tandon · Brooklyn Commons"
  ],
  "supabase": {
    "url": "https://drjanvdloblaumirzqef.supabase.co",
    "publishableKey": "sb_publishable_OzYD7c4e98w6F2skhOnPdw_YbgSb1n1",
    "bucket": "stories-media"
  },
  "letter": {
    "zh": {
      "greeting": "你好，路过这里的朋友：",
      "title": "能请你帮我\n捎件新鲜事吗？",
      "paragraphs": [
        "想请你帮个忙。今天走这条路的时候，能替我留意一件好玩的事吗？",
        "昨晚我刚放下包，女儿就问：“爸爸，今天路上有什么？”",
        "“没什么，跟昨天一样。”我说。",
        "她又问：“那，路灯也戴帽子吗？”",
        "我愣了一下。她看着我：“你不是每天都从它旁边走吗？”",
        "还真是。我天天经过，但似乎从未真正留意过周围。",
        "她画了几个问题，让我今天看仔细一点。如果你方便的话，你可以帮我拍点照片、或者说两句话，帮我看看附近有什么吗？",
        "晚上她再问起来，我也好有件新鲜事讲给她听。谢谢你啊。"
      ],
      "signature": "一个被女儿问住的爸爸"
    },
    "en": {
      "greeting": "Hello, you passing by,",
      "title": "Could you bring me\na little story?",
      "paragraphs": [
        "Could you do me a favor? If you’re walking this way today, keep an eye out for something good.",
        "Last night, I’d just put my bag down when my daughter asked, “Dad, what did you see on the way?”",
        "“Not much. Same as yesterday,” I said.",
        "“Do the streetlamps wear hats?” she asked.",
        "I stopped. She looked at me. “But don’t you walk past them every day?”",
        "She was right. I walk this way every day, but I don’t think I’ve ever really looked around.",
        "She drew a few questions and told me to look properly today. If you have a moment, could you take a few photos, or tell me a little about what’s nearby?",
        "Then when she asks tonight, I’ll have something to tell her. Thanks for helping."
      ],
      "signature": "A dad who got stumped"
    }
  },
  "questions": [
    {
      "id": "hat",
      "icon": "◒",
      "name": [
        "戴帽子的东西",
        "Something in a hat"
      ],
      "q": [
        "附近有什么东西也在戴帽子？",
        "Does anything around here wear a hat?"
      ],
      "hint": [
        "车、灯、房子……它们也会戴帽子吗？",
        "Cars, lamps, buildings… could they wear hats too?"
      ],
      "time": [
        "约 2–5 分钟",
        "About 2–5 min"
      ],
      "place": [
        "Jay Street 地铁入口附近",
        "Near the Jay Street subway entrances"
      ],
      "photo": 6463,
      "samplePhoto": 6476,
      "answer": [
        "这辆卡车把货箱伸到了驾驶室上面，好像戴了一顶大帽子。",
        "This truck’s cargo box stretches over the cab. It looks like a very big hat."
      ],
      "response": [
        "原来车也有自己的帽子呀。下次看到卡车，我也想抬头看看。",
        "So trucks have hats too. Next time I see one, I’ll look up."
      ],
      "short": [
        "谁戴帽子啦？",
        "Who’s wearing a hat?"
      ],
      "location": [
        -73.9871253,
        40.6933238
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    },
    {
      "id": "food",
      "icon": "◕",
      "name": [
        "不能吃的“好吃的”",
        "Looks good enough to eat"
      ],
      "q": [
        "附近有没有看起来很好吃，却不能吃的东西？",
        "Is there anything that looks delicious but isn’t food?"
      ],
      "hint": [
        "找一个让你想到食物的东西，它本身不能是食物哦。",
        "Find something that reminds you of food, but isn’t food itself."
      ],
      "time": [
        "约 2–5 分钟",
        "About 2–5 min"
      ],
      "place": [
        "6 MetroTech 红色雕塑附近",
        "Near the red sculpture at 6 MetroTech"
      ],
      "photo": 6481,
      "samplePhoto": 6481,
      "answer": [
        "这个红色雕塑像几片切得厚厚的香肠，歪歪地叠在一起。",
        "The red sculpture looks like thick slices of sausage, stacked a little crookedly."
      ],
      "response": [
        "这么大的“香肠”，大概只有巨人才吃得完吧。",
        "Only a giant could finish a “sausage” that big."
      ],
      "short": [
        "好吃，但不能吃",
        "Looks good. Can’t eat it."
      ],
      "location": [
        -73.98647,
        40.69389
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    },
    {
      "id": "animal",
      "icon": "♧",
      "name": [
        "藏在街上的动物",
        "An animal in disguise"
      ],
      "q": [
        "附近有没有长得像动物，却不是真的动物的东西？",
        "Can you find an animal that isn’t a real animal?"
      ],
      "hint": [
        "",
        ""
      ],
      "time": [
        "约 2–5 分钟",
        "About 2–5 min"
      ],
      "place": [
        "Brooklyn Commons 广场步道",
        "Brooklyn Commons pedestrian area"
      ],
      "photo": 6487,
      "samplePhoto": 6489,
      "answer": [
        "我在路边找到一只从井盖里探出来的鳄鱼！它嘴里还有一个小人。",
        "I found an alligator peeking out of a manhole. There’s a little person in its mouth!"
      ],
      "response": [
        "我以后走路，要留意脚边有没有小动物探出头来。",
        "Now I want to look for tiny animals peeking out beside my feet."
      ],
      "short": [
        "街上藏着小动物",
        "Animals in disguise"
      ],
      "location": [
        -73.98528,
        40.69356
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    },
    {
      "id": "door",
      "icon": "▥",
      "name": [
        "你最喜欢的门",
        "Your favorite doorway"
      ],
      "q": [
        "你觉得附近哪扇门最漂亮？",
        "Which door around here do you think is the prettiest?"
      ],
      "hint": [
        "可以告诉我，你喜欢它哪里吗？",
        "Will you tell me what you like about it?"
      ],
      "time": [
        "约 2–5 分钟",
        "About 2–5 min"
      ],
      "place": [
        "Duffield Street 历史住宅与教堂一带",
        "Around the historic houses and church on Duffield Street"
      ],
      "photo": 6505,
      "samplePhoto": 6502,
      "answer": [
        "我喜欢这扇白门。门上有格子一样的光影，好像穿了一件有花纹的衣服。",
        "I like this white door. The patterned light makes it look like it’s wearing a checked outfit."
      ],
      "response": [
        "同一扇门，换一个时间经过，会不会穿上不一样的衣服呢？",
        "Would the same door wear a different outfit at another time of day?"
      ],
      "short": [
        "最漂亮的门",
        "The prettiest door"
      ],
      "location": [
        -73.98436,
        40.69274
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    },
    {
      "id": "tree",
      "icon": "✳",
      "name": [
        "不一样的圣诞树",
        "A little forest of Christmas trees"
      ],
      "q": [
        "附近的圣诞树都长得一样吗？",
        "Do all the Christmas trees around here look the same?"
      ],
      "hint": [
        "看看你能发现几棵，窗户里面的也算。",
        "See how many you notice. Trees behind windows count too."
      ],
      "time": [
        "约 3–8 分钟，可随路继续",
        "About 3–8 min; keep looking along your way"
      ],
      "place": [
        "Brooklyn Commons 与周边大堂",
        "Brooklyn Commons and nearby lobbies"
      ],
      "photo": 6482,
      "samplePhoto": 6488,
      "answer": [
        "广场的树很大，大堂里的树却小小的。以前我只看见了外面那棵。",
        "The tree outside is huge, but the lobby tree is little. I used to notice only the one outside."
      ],
      "response": [
        "原来附近还有好多小小的圣诞节，藏在窗户里面。",
        "There are little Christmases hidden behind the windows too."
      ],
      "short": [
        "找找圣诞树",
        "A little Christmas forest"
      ],
      "location": [
        -73.9858,
        40.69412
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    },
    {
      "id": "light",
      "icon": "☼",
      "name": [
        "第一盏亮起的灯",
        "The first light of evening"
      ],
      "q": [
        "天快黑的时候，哪一盏灯会先亮起来？",
        "When evening comes, which light turns on first?"
      ],
      "hint": [
        "留意一会儿；没看到亮起的瞬间，也可以记下哪盏已经亮了、哪盏还没亮。",
        "Watch for a moment. If you miss it, note which lamps are already on and which are still dark."
      ],
      "time": [
        "傍晚可选 · 留意约 3–5 分钟",
        "Optional at dusk · watch for about 3–5 min"
      ],
      "place": [
        "Jay Street 与广场的灯光",
        "Lights along Jay Street and the square"
      ],
      "photo": 6518,
      "samplePhoto": 6469,
      "answer": [
        "经过这里时，路灯已经亮了。另一侧的绿白球灯还暗着。我没看到第一盏亮起的瞬间。",
        "As I passed, the streetlight was on but a green-and-white globe nearby was dark. I didn’t catch which one came on first."
      ],
      "response": [
        "原来还可以把“没看见的那一刻”留到下一次路过。",
        "Maybe we can save the moment we missed for our next walk."
      ],
      "short": [
        "等一盏灯亮",
        "Waiting for a light"
      ],
      "location": [
        -73.9871,
        40.69418
      ],
      "locationNote": [
        "建议 NFC 点位；参考附近地标，安装前需现场确认。",
        "Proposed NFC point near this landmark; confirm on site before installation."
      ]
    }
  ]
};
