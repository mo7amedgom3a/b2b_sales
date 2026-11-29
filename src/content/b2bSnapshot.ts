import type { ApiB2BProgram, B2BTrainer } from '../lib/api'

/**
 * Offline fallback: one B2B library course per program from the «المبيعات والنمو»
 * track (`/api/v1/b2b/courses?track=sales-growth`, captured 2026-11-29). Only used
 * when the public B2B API is unreachable, so every course shown is B2B.
 */
export const b2bSnapshot: ApiB2BProgram[] = [
  {
    "program_id": "b2b-11822",
    "kind": "program",
    "title": "المعالجه المحاسبيه للديون",
    "slug": "Debt_Collection_Skills",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/idmw81k8malz9awgs6g9bkgu4rohnc1jhuy22tkhmxddirdv7z.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 1479.0,
    "original_course_id": 272,
    "category": {
      "category_id": 3,
      "name": "المبيعات وخدمة العملاء",
      "code": "legacy-category-3"
    },
    "categories": [
      {
        "category_id": 3,
        "name": "المبيعات وخدمة العملاء",
        "code": "legacy-category-3"
      },
      {
        "category_id": 29,
        "name": "المالية والمحاسبة",
        "code": "legacy-category-29"
      }
    ],
    "trainers": [
      {
        "trainer_id": 128,
        "name": "أ. براءه الزعبي",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/sca186uo2e.png",
        "expert_key": "128"
      }
    ]
  },
  {
    "program_id": "b2b-11691",
    "kind": "program",
    "title": "Business English: THE GLOBAL ECONOMY & INTERCULTURAL ISSUES",
    "slug": "Business_English_Advanced_Level",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/3wow08yvhhktk08lrn2p8zan8nkec94ua5b8jedqx4gidscwi0.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 2270.0,
    "original_course_id": 315,
    "category": {
      "category_id": 4,
      "name": "الفاعلية الشخصية",
      "code": "legacy-category-4"
    },
    "categories": [
      {
        "category_id": 4,
        "name": "الفاعلية الشخصية",
        "code": "legacy-category-4"
      }
    ],
    "trainers": [
      {
        "trainer_id": 145,
        "name": "أ. عمر عبدالرحيم",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/amint0g4ra.png",
        "expert_key": "145"
      }
    ]
  },
  {
    "program_id": "b2b-11685",
    "kind": "program",
    "title": "BUSINESS WRITING & PRESENTATIONS & MEETINGS",
    "slug": "Business_English_Intermediate_Level",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/yewaww13sbput7r2w05swoxka3z1h9rerbr56wx19j2cx0xr7r.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 4153.0,
    "original_course_id": 314,
    "category": {
      "category_id": 4,
      "name": "الفاعلية الشخصية",
      "code": "legacy-category-4"
    },
    "categories": [
      {
        "category_id": 4,
        "name": "الفاعلية الشخصية",
        "code": "legacy-category-4"
      }
    ],
    "trainers": [
      {
        "trainer_id": 145,
        "name": "أ. عمر عبدالرحيم",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/amint0g4ra.png",
        "expert_key": "145"
      }
    ]
  },
  {
    "program_id": "b2b-11679",
    "kind": "program",
    "title": "Common English Mistakes",
    "slug": "Business_English_Elementary_Level",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/fjo5m7uu7g1q9aqllm7rt6dphaq1xa2qobcogoayhj074hw8ch.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 1504.0,
    "original_course_id": 313,
    "category": {
      "category_id": 4,
      "name": "الفاعلية الشخصية",
      "code": "legacy-category-4"
    },
    "categories": [
      {
        "category_id": 4,
        "name": "الفاعلية الشخصية",
        "code": "legacy-category-4"
      }
    ],
    "trainers": [
      {
        "trainer_id": 145,
        "name": "أ. عمر عبدالرحيم",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/amint0g4ra.png",
        "expert_key": "145"
      }
    ]
  },
  {
    "program_id": "b2b-11664",
    "kind": "program",
    "title": "التفكير أساس النجاح",
    "slug": "Thinking_Methodologies",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/t0libmvdnt52dsgmlwrwdek71y4gsovkj5lzf592pje71uxdw1.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 2903.0,
    "original_course_id": 234,
    "category": {
      "category_id": 4,
      "name": "الفاعلية الشخصية",
      "code": "legacy-category-4"
    },
    "categories": [
      {
        "category_id": 4,
        "name": "الفاعلية الشخصية",
        "code": "legacy-category-4"
      }
    ],
    "trainers": [
      {
        "trainer_id": 78,
        "name": "أ. عماد أديب",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/z66zyhjt88.png",
        "expert_key": "78"
      }
    ]
  },
  {
    "program_id": "b2b-11656",
    "kind": "program",
    "title": "اللياقة الذهنية في التعامل مع الضغوط والتوتر",
    "slug": "Pressures_&_Stress_Management_",
    "short_description": null,
    "image_url": "https://s3.eu-west-1.amazonaws.com/course.emasteryacademy.com/r1cs99u71i4s326fdy6duorpmsxlqnbyft1mz42vmvek7lkeb8.png",
    "is_diploma": false,
    "lesson_count": 1,
    "duration_seconds": 2001.0,
    "original_course_id": 165,
    "category": {
      "category_id": 4,
      "name": "الفاعلية الشخصية",
      "code": "legacy-category-4"
    },
    "categories": [
      {
        "category_id": 4,
        "name": "الفاعلية الشخصية",
        "code": "legacy-category-4"
      }
    ],
    "trainers": [
      {
        "trainer_id": 79,
        "name": "أ. علياء العنبر",
        "avatar_url": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/qhnvl66r6q.png",
        "expert_key": "79"
      }
    ]
  }
]

/** Offline fallback: the B2B library's leading trainers (sales track first), captured 2026-11-25. */
export const b2bTrainersSnapshot: B2BTrainer[] = [
  {
    "id": 82,
    "name": "أ. عبدالرحمن زيدان",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/b2r2wl4x56.png",
    "programs": 3,
    "salesPrograms": 3,
    "topCategory": "التسويق المتكامل"
  },
  {
    "id": 112,
    "name": "أ. محمد سعد إبراهيم",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/gvp1hl9wm8.png",
    "programs": 3,
    "salesPrograms": 3,
    "topCategory": "التسويق المتكامل"
  },
  {
    "id": 145,
    "name": "أ. عمر عبدالرحيم",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/amint0g4ra.png",
    "programs": 3,
    "salesPrograms": 3,
    "topCategory": "الفاعلية الشخصية"
  },
  {
    "id": 108,
    "name": "أ. إبراهيم سلامة",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/54rsouhhsa.png",
    "programs": 5,
    "salesPrograms": 2,
    "topCategory": "الادارة والأعمال"
  },
  {
    "id": 79,
    "name": "أ. علياء العنبر",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/qhnvl66r6q.png",
    "programs": 2,
    "salesPrograms": 2,
    "topCategory": "الفاعلية الشخصية"
  },
  {
    "id": 116,
    "name": "أ. مدحت ياسين",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/mrqlgr7ixm.png",
    "programs": 2,
    "salesPrograms": 2,
    "topCategory": "التسويق المتكامل"
  },
  {
    "id": 73,
    "name": "أ. كريم عبدالحميد",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/mdt5gsym07.webp",
    "programs": 2,
    "salesPrograms": 2,
    "topCategory": "التسويق المتكامل"
  },
  {
    "id": 128,
    "name": "أ. براءه الزعبي",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/sca186uo2e.png",
    "programs": 3,
    "salesPrograms": 1,
    "topCategory": "القطاع المصرفي"
  },
  {
    "id": 71,
    "name": "أ. مصطفى شعيب",
    "avatar": "https://s3.eu-west-1.amazonaws.com/trainer.emasteryacademy.com/26whbts6ei.png",
    "programs": 3,
    "salesPrograms": 1,
    "topCategory": "الادارة والأعمال"
  }
]
