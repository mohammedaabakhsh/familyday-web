// Approved resort content. Cards, cabin details and map read these same fields.
// Keep public cabin IDs and booking URLs unchanged. The rest house has its own data.
const data = {
  "resort": {
    "items": [
      {
        "id": 1,
        "livingRoom": "integrated",
        "img": 12,
        "name": "بيت الدوم 1",
        "type": "قبة للأزواج بصالة مدمجة مع غرفة النوم وبانيو داخلي وجاكوزي داخل المسبح",
        "suitable": "مناسب للأزواج",
        "rooms": 1,
        "guests": 2,
        "bathroom": 1,
        "bathroomDetails": [
          "حمام خاص داخل غرفة النوم الرئيسية"
        ],
        "badge": "تجربة فريدة",
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "صالة داخلية مدمجة مع غرفة النوم",
            "بانيو داخلي بغرفة النوم",
            "ركن المطبخ"
          ],
          "outdoor": [
            "جلسة خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار مع جاكوزي بمقاس 7 × 4 م",
          "depthCm": 140,
          "depthInLabel": true,
          "facilities": [
            "سرير تشميس داخل المسبح",
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthUnit": "سم"
        },
        "minibar": true,
        "bath": {
          "summary": "بانيو داخلي",
          "outdoorPrivacy": false
        },
        "description": "تجربة إقامة مختلفة داخل قبة تجمع غرفة النوم والصالة في مساحة واحدة\nمناسب للأزواج حتى ضيفين\nويتميّز ببانيو داخل غرفة النوم وجاكوزي داخل المسبح الخاص"
      },
      {
        "id": 12,
        "livingRoom": "integrated",
        "img": 12,
        "name": "بيت الدوم 2",
        "type": "قبة للأزواج بصالة مدمجة مع غرفة النوم وبانيو داخلي وجاكوزي داخل المسبح",
        "suitable": "مناسب للأزواج",
        "rooms": 1,
        "guests": 2,
        "bathroom": 1,
        "bathroomDetails": [
          "حمام خاص داخل غرفة النوم الرئيسية"
        ],
        "badge": "تجربة فريدة",
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "صالة داخلية مدمجة مع غرفة النوم",
            "بانيو داخلي بغرفة النوم",
            "ركن المطبخ"
          ],
          "outdoor": [
            "جلسة خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار مع جاكوزي بمقاس 7 × 4 م",
          "depthCm": 140,
          "depthInLabel": true,
          "facilities": [
            "سرير تشميس داخل المسبح",
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthUnit": "سم"
        },
        "minibar": true,
        "bath": {
          "summary": "بانيو داخلي",
          "outdoorPrivacy": false
        },
        "description": "تجربة إقامة مختلفة داخل قبة تجمع غرفة النوم والصالة في مساحة واحدة\nمناسب للأزواج حتى ضيفين\nويتميّز ببانيو داخل غرفة النوم وجاكوزي داخل المسبح الخاص"
      },
      {
        "id": 2,
        "img": 2,
        "name": "الكوخ الهرمي",
        "type": "كوخ هرمي بطابع خشبي للأزواج مع بانيو خارجي بخصوصية كاملة",
        "suitable": "مناسب للأزواج",
        "rooms": 1,
        "guests": 2,
        "bathroom": 1,
        "bathroomDetails": [
          "حمام خاص داخل غرفة النوم الرئيسية"
        ],
        "hall": true,
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "بانيو خارجي بخصوصية كاملة",
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 4 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true,
          "depthUnit": "سم"
        },
        "minibar": true,
        "bath": {
          "summary": "بانيو خارجي",
          "outdoorPrivacy": true,
          "privacyInLabel": true
        },
        "description": "إقامة بطابع خشبي داخل كوخ بتصميم هرمي\nمناسب للأزواج حتى ضيفين\nويتميّز ببانيو خارجي بخصوصية كاملة"
      },
      {
        "id": 3,
        "img": 1,
        "name": "الكوخ الكلاسيكي",
        "type": "كوخ للعائلات حتى 15 ضيفًا مع صالة داخلية واسعة وغرفة نوم واحدة وإمكانية الربط برويال",
        "suitable": "مناسب للعائلات",
        "rooms": 1,
        "guests": 15,
        "bathroom": 1,
        "bathroomDetails": [
          "حمام خاص داخل غرفة النوم الرئيسية"
        ],
        "hall": true,
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "صالة داخلية واسعة وجلسات خارجية لجمعاتكم مع غرفة نوم واحدة بسرير مزدوج\nمناسب للتجمعات العائلية حتى 15 ضيفًا\nويمكن ربطه بكوخ رويال عبر باب داخلي عند حجزهما معًا بسعة إجمالية حتى 35 ضيفًا"
      },
      {
        "id": 4,
        "img": 5,
        "name": "البيت اليوناني 1",
        "type": "كوخ بطابع يوناني للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true,
          "depthUnit": "سم"
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "طابع يوناني يجمع اللمسات التراثية والبساطة الحديثة\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 13,
        "img": 5,
        "name": "البيت اليوناني 2",
        "type": "كوخ بطابع يوناني للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true,
          "depthUnit": "سم"
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "طابع يوناني يجمع اللمسات التراثية والبساطة الحديثة\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 5,
        "img": 4,
        "name": "كوخ بالم بيتش",
        "type": "طابع أفريقي بالخشب والبامبو والقش للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "أجواء بطابع أفريقي تجمع الخشب والبامبو والقش\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 6,
        "img": 0,
        "name": "الكوخ البوهيمي",
        "type": "طابع بوهيمي مستوحى من الطبيعة للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "طابع بوهيمي بسيط بلمسات مستوحاة من الطبيعة\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 7,
        "img": 1,
        "name": "الكوخ الفرنسي",
        "type": "كوخ خشبي بطابع فرنسي للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "كوخ خشبي بطابع فرنسي ولمسات أنيقة\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 8,
        "img": 2,
        "name": "الكوخ الريفي",
        "type": "طابع ريفي أوروبي للعائلات حتى 10 ضيوف؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 10,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "أجواء ريفية مستوحاة من الطراز الأوروبي\nمناسب للعائلات حتى 10 ضيوف\nغرفتان للنوم وحمامان"
      },
      {
        "id": 9,
        "img": 3,
        "name": "كوخ رويال",
        "type": "أكبر أكواخ المنتجع للعائلات حتى 20 ضيفًا؛ غرفتان للنوم وإمكانية الربط بالكلاسيكي",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 20,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "",
          "outdoorPrivacy": false
        },
        "description": "أكبر أكواخ المنتجع بطابع خشبي أنيق ومساحات واسعة لجمعاتكم\nمناسب للتجمعات العائلية حتى 20 ضيفًا؛ غرفتان للنوم وحمامان\nويمكن ربطه بالكوخ الكلاسيكي عبر باب داخلي عند حجزهما معًا بسعة إجمالية حتى 35 ضيفًا"
      },
      {
        "id": 10,
        "img": 4,
        "name": "البيت البانورامي",
        "type": "واجهات زجاجية بانورامية وجاكوزي داخلي للعائلات حتى 15 ضيفًا؛ غرفتان للنوم",
        "suitable": "مناسب للعائلات",
        "rooms": 2,
        "guests": 15,
        "bathroom": 2,
        "hall": true,
        "bathroomDetails": [
          "حمام خاص بغرفة النوم الرئيسية وحمام مشترك"
        ],
        "badge": null,
        
        "features": {
          "indoor": [
            "غرفة النوم الرئيسية بسرير مزدوج",
            "غرفة النوم الثانية بسريرين مفردين",
            "بانيو مع جاكوزي بغرفة النوم",
            "صالة داخلية",
            "ركن المطبخ",
            "طاولة طعام"
          ],
          "outdoor": [
            "جلسات خارجية",
            "شواية"
          ],
          "kitchen": [
            "موقد كهربائي",
            "ميكروويف",
            "ثلاجة",
            "غلاية",
            "ماكينة قهوة",
            "أدوات مطبخ أساسية",
            "ميني بار"
          ],
          "stay": [
            "واي فاي مجاني",
            "تلفزيون ذكي",
            "سماعات داخلية (ساوند بار)"
          ]
        },
        "pool": {
          "label": "مسبح خاص للكبار بمقاس 7 × 4 م",
          "depthCm": 140,
          "facilities": [
            "كراسي تشميس",
            "دش خارجي"
          ],
          "depthInLabel": true
        },
        "minibar": true,
        "bath": {
          "summary": "جاكوزي داخلي",
          "outdoorPrivacy": false
        },
        "description": "واجهات زجاجية بانورامية تطل على حديقتكم الخاصة\nمناسب للعائلات حتى 15 ضيفًا؛ غرفتان للنوم وحمامان\nويتميّز ببانيو مع جاكوزي داخل غرفة النوم"
      },
      {
        "id": 11,
        "img": 4,
        "name": "الحديقة المشتركة",
        "type": "حديقة مشتركة لجميع ضيوف المنتجع تضم ألعاب أطفال وشاشة عرض",
        "suitable": "مناسب للجميع",
        "rooms": 0,
        "guests": 0,
        "bathroom": 0,
        "hall": false,
        "badge": "مشترك",
        "tags": [
          "ألعاب أطفال متنوعة",
          "|",
          "شاشة عرض مشتركة للأطفال",
          "|",
          "جلسات خارجية"
        ],
        "description": "حديقة مشتركة وسط الأكواخ متاحة لجميع ضيوف المنتجع\nتضم ألعاب أطفال وشاشة عرض\nولكل كوخ باب خاص يفتح على الحديقة مباشرة"
      }
    ]
  }
};

// Physical units have independent records, including those with matching specifications.
function resortGuestText(count) {
  return count === 2 ? 'حتى ضيفين' : 'حتى ' + count + (count <= 10 ? ' ضيوف' : ' ضيفًا');
}
function resortRoomText(count) {
  return count === 1 ? 'غرفة واحدة' : count === 2 ? 'غرفتان' : count + ' غرف';
}
function resortBathroomText(count) {
  return count === 1 ? 'حمام واحد' : count === 2 ? 'حمامان' : count + ' حمامات';
}

// Keep measurement pairs in their approved order inside Arabic descriptions.
function localizeSpecificationUnits(text) {
  return text.replace(/\bcm\b/g, 'سم').replace(/\bm\b/g, 'م');
}
function formatSpecificationText(text) {
  return window.FD_MEASUREMENTS.formatEscaped(localizeSpecificationUnits(text));
}

// One factual source for the detail cards and illustrated room specifications.
function resortTourCards(cabin, part) {
  var indoor = cabin.features.indoor;
  if (part === 'living') {
    var rank = function(text){return /تلفزيون/.test(text)?0:/سماعات/.test(text)?1:2;};
    return cabin.features.stay.slice().sort(function(a,b){return rank(a)-rank(b);}).map(function(text){
      return {value:text,icon:/تلفزيون/.test(text)?'tv':/سماعات/.test(text)?'speaker':'wifi'};
    });
  }
  if (part === 'bathroom') return cabin.bathroomDetails.flatMap(function(text){
    var values=text==='حمام خاص بغرفة النوم الرئيسية وحمام مشترك' ? ['حمام خاص داخل غرفة النوم الرئيسية','حمام مشترك'] : text.replace(/^حمامان:\s*/, '').split(' – ');
    return values.map(function(value){return {value:value,icon:'shower'};});
  });
  if (part === 'tub') return indoor.concat(cabin.features.outdoor).filter(function(text){return /بانيو/.test(text);}).map(function(text){return {value:text,icon:'tub'};});
  var label = part === 'twin' ? 'غرفة النوم الثانية' : 'غرفة النوم الرئيسية';
  return indoor.filter(function(text){return text.indexOf(label)===0;}).map(function(text){
    var value=text.slice(label.length).trim().replace(/^بـ?/, '').replace(/^سريرين مفردين$/, 'سريران مفردان');
    return {value:value,icon:'bed'};
  });
}
function resortCombinedGuests() {
  return [3,9].reduce(function(total,id){return total+data.resort.items.find(function(c){return c.id===id;}).guests;},0);
}

// Owner-approved shared wording; venue-specific facts remain independent.
var FD_RESORT_NOTES = Object.freeze({driverRoom:'غرفة سائق خارجية متاحة حسب التوفر',minibarTitle:'ميني بار',minibarContents:'مشروبات وسناكس',minibarFee:'برسوم إضافية'});
