import { HazardId } from '../types';

export type ProofCategory = 'reddit' | 'media' | 'official';

export interface ProofSourceLink {
  label: string;
  url: string;
}

export interface CommunityProofItem {
  id: string;
  title: string;
  category: ProofCategory;
  sourceLabel: string;
  topicTag: string;
  proofStat?: string;
  summary: string;
  takeaways: string[];
  linkedJobIds: string[];
  hazard?: HazardId;
  sources: ProofSourceLink[];
}

/**
 * Real-world occupational health proof and most-discussed community topics.
 * Every source URL and statistic below comes directly from verified public WHO, ILO,
 * CDC/NIOSH, NIH, and Reddit community discussions retrieved via web search.
 */
export const COMMUNITY_PROOF_ITEMS: CommunityProofItem[] = [
  {
    id: 'who-long-hours',
    title: 'Long Working Hours (55+ hrs/week) — Stroke & Heart Risk',
    category: 'official',
    sourceLabel: 'WHO & ILO Joint Estimates',
    topicTag: 'Top Global Finding',
    proofStat: '745,000 deaths/yr · +35% stroke risk',
    summary:
      'Landmark WHO and ILO estimates found working 55+ hours per week is the single largest occupational disease burden worldwide—linked to a 35% higher stroke risk and 17% higher ischemic heart disease death risk compared to 35–40 hour weeks.',
    takeaways: [
      'Chronic overwork drives elevated stress hormones, sleep loss, and blood pressure strain.',
      'Across all occupational causes combined, WHO/ILO tracked 1.9 million work-related deaths in a single year (81% non-communicable diseases).',
      'Clear daily stop-times, recovery sleep, and short active breaks lower long-term cardiovascular load.',
    ],
    linkedJobIds: ['software-engineer', 'registered-nurse', 'long-haul-truck-driver'],
    hazard: 'shift_work',
    sources: [
      {
        label: 'WHO Report: Long Working Hours',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFzD4QcKSfNO1kV0H6a-PmHgNWmoD1FUDkgnFRDXukuQD0Exe1fvs1-qJGl7XC4FjK3ho71ni5rXxS4ajVB7Ve1qbF2V5Vbw1uy1lbeFbGBSQOxtFwNH0vTMJ9uHPdTyVQLPiBdAH-P9eHyvCCO2dsyBUbTHL6lseLtfPlLvIQSAQRY86l6JvNDPbtSrxB0RciHis7lGK_UtHXoYtF7nGDVYEt33ahRR2a5',
      },
      {
        label: 'ILO Monitoring Report (1.9M Deaths)',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFPO6EXix5Wpb9Yf_37-bjVhRYVVE-qB-L3LlwrikfPmfsTST6SRFPzvD1QDjTfSwRSeIuXMScifaMsV8GwioiSGuAX1oHbmdvwXUaaRsVyx62DbqdtrgeZ7bW70OyaVEK8vsVyx62DbqdtrgeZ7bW70OyaVEK8vsZqBVPaug_ndyZBQ3LYPqjlQCdJu6OmQURjYTtvokKw==',
      },
      {
        label: 'NIH PubMed Summary',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFNIH6PYBhIiOe1Sc9HzC3jY_8TwRlLdFmkYDqLAn5dcNS47hxExlXzzhRIMjqkzrKbwO1ypKN3OKyysFetqCO1RZuTrZYGbTjj7LbktUlLlj-pAwrg-mV9CyH1vM_eztCzKs7hvvf2',
      },
    ],
  },
  {
    id: 'reddit-desk-sciatica',
    title: 'Desk Jobs, L4–L5 Disc Bulge & Sciatica Flare-Ups',
    category: 'reddit',
    sourceLabel: 'r/Sciatica · r/backpain',
    topicTag: 'Most Discussed on Reddit',
    summary:
      'Thousands of office and remote workers on r/Sciatica and r/backpain report slouched sitting as the #1 trigger behind L4–L5 disc flare-ups and leg pain. No single chair prevents pain if you sit statically for hours.',
    takeaways: [
      'Workers consistently swear by getting up every 20–30 minutes before pain begins—not after.',
      'Use a lumbar cushion or rolled towel to preserve the lower-back curve and keep feet flat at 90°.',
      'Alternate sitting and standing; core endurance work (under clinical guidance) and hip-hinging help long-term.',
    ],
    linkedJobIds: ['software-engineer', 'data-analyst', 'accountant'],
    hazard: 'sitting',
    sources: [
      {
        label: 'r/Sciatica: Desk Job L4–L5 Tips',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHe-Ix9tjNCDwnpYW9poW5AHC_fISBXCoi0iewqzbf3taMgWe_qEM6I-e87xqVBNfC1ksnd9IllSuUh9YkcO1-_uKFGrri6B7vcUPO97792xoB9JIzwiZ7Wn4AtbE-Y8fvQDhHX-fzp_8bIY_sXIxB4i3akXRq_We4nfhLn9zD3_thdeF8QtvqyJOGPqzKViZ0QNa1gS8RS',
      },
      {
        label: 'r/backpain: Sitting vs Standing Setup',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFOYifE1xJY7uR-FOBmua4vp4_un2zYME5Y0dUCBNuqxkWw6sw8zsAP9sS7gdcvxr36NWflqrzHdyxuAgQmCHhZ3moUajqEE4zQcm36YGsJQN4JQQUaO-kzj84SZxxvWKhQr73aeSmARzmNY_M2idfZNWnmBnf6tvVedUh8woGRPiR0MXfDX-p-B8GmOvGxPssLzTqOG8zr_Zk=',
      },
      {
        label: 'r/Sciatica: Posture & Break Timers',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFVnvlN5klPgnil53Ivg441cwglRp_DriTJ2pxGyDgQbNfvZmq0BeuBVJY644ILGfwLZdcaGX4B4GMVQ5ZE54PM9LsaJPkXxrQZgu3FIuO-S96DLDcivMBK8WLymFcKFMlPDJxs4l8vlUiUYSPpyenongBkFYB_0PqfndLv9aJN86AHhb2e3suV_ByeQ==',
      },
    ],
  },
  {
    id: 'media-silicosis-stone',
    title: 'Engineered Stone Silicosis Crisis & Dust Mask Failures',
    category: 'media',
    sourceLabel: 'News · r/Construction · NIH',
    topicTag: 'Major Safety News',
    proofStat: 'Up to 90%+ crystalline silica',
    summary:
      'News coverage, r/Construction, and medical reports highlight severe accelerated silicosis among young stone-cutting workers handling engineered quartz countertops—which contain far more silica than natural granite (~30%).',
    takeaways: [
      'Fine dried dust lingers on floors, tools, and clothing even after wet-cutting dries out.',
      'Loosely fitted disposable masks or thin cloth fail to stop ultra-fine silica particles; proper fit-tested respirators are critical.',
      'Major health agencies pushed historic bans and stricter shop ventilation rules following rising lung transplant cases.',
    ],
    linkedJobIds: ['brick-mason', 'stone-cutter', 'construction-laborer'],
    hazard: 'dust_fumes',
    sources: [
      {
        label: 'NIH Study: Accelerated Silicosis',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEr5BhV0zKpgZE76NJcFk_tZlFC0VyHzdIDESTOTFYW4MK68uXt11CqxpKjBZqbCrlJiGk5w-QFF7dcijWbxLZeV27hGr38FTQcEtPpPmFCXmmEzCTWHBoFUMUV_O4XjtvoFl8rOVCAWg==',
      },
      {
        label: 'UMN Public Health Coverage',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFxcmDUS17BoUBtk9kuAmkDHhiN4mKk-9EeI7oe1wf-dl6i-dWE-eIJ-wkVh-XEzFDZJ3UNb5PLNf-adVnBw4sXy8MSlxP0wCAeO1ZfcZdFEhPdeYpLjSuIxx-eBkoG9nwnW0aoP-gmaJMme3g8TyjIqQOJ-nhfAZ_ebWT81yLNQ8mkDvpTfPgmsxFtViqDR-MzyFQsudpPWDxkXuuyvntP1qPegeMeqKbS6Ps7J_Y_',
      },
      {
        label: 'r/news Discussion on Stone Workers',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHiij979tQpeQxBDfhOdjjMf4q8WO9aPeRcQEQWqxfZgdOozhn2DgucPahTs_6M4Q3bt7-YC1Xe7oyyXXsbQO5Q3A9U8QczXduVzHXmT2q4vNmThGYqg6iZzziiZjEEh7J1ijSJ05MKtdWn07Z5dnULmLrYDvwBh1qbsDXi5L7PiNqwbLCFAPNWFO3-OyriNhsntgFfZio-gHpl7n1Z',
      },
    ],
  },
  {
    id: 'reddit-standing-veins',
    title: 'Nurses & Teachers: Varicose Veins & Heel Pain From Standing',
    category: 'reddit',
    sourceLabel: 'r/nursing · r/Teachers',
    topicTag: 'High Forum Activity',
    summary:
      'On r/nursing and r/Teachers, standing 8–12 hours on hard floors drives recurring threads on swollen veins and plantar fasciitis. Workers emphasize early prevention before vein valves permanently stretch.',
    takeaways: [
      '15–20 mmHg compression socks are widely recommended for daily shifts (replace every 3–6 months as elastic weakens).',
      'Supportive arch-cushioned shoes and avoiding barefoot walking on hard floors at home speed plantar recovery.',
      'Persistent aching or visible bulging veins warrant a vascular checkup or ultrasound rather than ignoring symptoms.',
    ],
    linkedJobIds: ['registered-nurse', 'primary-school-teacher', 'retail-cashier'],
    hazard: 'standing',
    sources: [
      {
        label: 'r/nursing: Compression Socks Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHVm8ClyydLK3-eAMfokOnfLei505ZADMV9B8wodHx1enGXfSmGFgLp9aU9i5qS7LIfh_gFGVzumi7wO9KIjD9upWaEG_uVS6C3N2g604YaTo1jBV0NgoFo5oLC47LP9412i_ird5ZR5P7PO178oSIQi1I0cVlRlTrfDuaSd6RUdOXH',
      },
      {
        label: 'r/Teachers: All-Day Footwear & Pain',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFyvpqKIHNCRKNAPOo55h74OKnT7PClaOkGiH3HycrBrp3-mMTUjEmZwazIycuvGK7RT4tRonAfWGHHgy2Hx1SN5xLj3sLBc1rO9Fj6iUx2mQzFvycvgsttC-hvQbNAXgwu9FcJHtybUrZVN94aDOHInXblQLDita0Ihed2UldOFt0Oj1-QjNzMi3Dv',
      },
      {
        label: 'Vein Care & Shift Recovery Thread',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHCRvmF8FYK4WuGPntj0on3QnZ0kI7LDunWgvW9kgRW9kHqmaEui9oJd32Ca50xNxLl7toCskJjC_MAgrRg2BCM1VrX1Hr_rI0VHCvPfol50ts5XxvGR6DtlaKi_ggDMZRkJjgY2DoKLn3vJZcXRF-tVZRoPQEi9pUcIfPKyVSboP7pa3PvitexjwmNgMlQEzMdNmU9ZGDIRd9c',
      },
    ],
  },
  {
    id: 'niosh-hearing-loss',
    title: 'Occupational Hearing Loss & Ringing Ears (Tinnitus)',
    category: 'official',
    sourceLabel: 'CDC / NIOSH Surveillance',
    topicTag: 'Official Proof',
    proofStat: '23% construction · 20% manufacturing',
    summary:
      'CDC and NIOSH monitoring shows 23% of noise-exposed construction workers and 20% in manufacturing develop measurable hearing impairment—plus elevated tinnitus linked to sleep, stress, and cardiovascular strain.',
    takeaways: [
      'NIOSH recommends an 85 dBA limit over an 8-hour shift—if you must shout at arm’s length, hearing protection is needed.',
      'Chronic tinnitus and hearing loss reduce warning-alarm awareness on worksites, raising injury risk.',
      'Combine quieter tool maintenance, exposure rotation, properly fitted earplugs/earmuffs, and annual hearing checks.',
    ],
    linkedJobIds: ['carpenter', 'assembly-line-worker', 'auto-rickshaw-driver'],
    hazard: 'noise',
    sources: [
      {
        label: 'CDC/NIOSH Construction Hearing Data',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEhcFDCVfQbb48G8iTffdL4tLjurNqqZIOHJ3zibmmzgGunP11G7DADneGO3bGbAcUMMSwySaShyjp5Pc6RtBlJyjIchs4cS_ArqWMv1SwhYKqF2Gw8eDd1kn4eS91iHEEPVO_KAO0KNRu_AZA9UorA93mb',
      },
      {
        label: 'CDC/NIOSH Manufacturing Hearing Data',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGqwLlbswuyG95DUkYUGRKT57C40MzQQ9WNVOt4ZiqMDG1JQAdeyaemiJkLgM2ShHjyv-aauQHPP514kS8imwBfeRhhpq_UQp4KXxGtBfqKti9dqJ9i1GW6IL0Fozo1wQIW1n5mCho6H5nSerlLiyOHRE6m_w==',
      },
      {
        label: 'NIOSH 85 dBA Noise Limit Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH1irZoKaPcygPqyhauoGo8PDsHzrl650wO0zw4hQc_M-XwcufaG_4uJ4WyjPiyBKXHY-3XPQz-8WMqp-5hBQxXvedcu_M9v4a0CSFQyKq3RXY-cxRdzBmVfAqcqjFEOtK_Zh2cx8rXx30yqvg=',
      },
    ],
  },
  {
    id: 'reddit-dev-carpal',
    title: 'Software Developers: Carpal Tunnel, Wrist Tingling & RSI',
    category: 'reddit',
    sourceLabel: 'r/cscareerquestions · r/ErgoMechKeyboards',
    topicTag: 'Popular Tech Thread',
    summary:
      'Developers across programming and ergonomic forums frequently share how flat mice, outstretched keyboards, and resting wrists while actively typing trigger numbness and median nerve pressure.',
    takeaways: [
      'Vertical "handshake" mice and thumb/finger trackballs reduce forearm twist compared to flat mice.',
      'Split/tented keyboards keep shoulders relaxed and wrists straight—never press wrists down onto pads while actively typing.',
      'If finger numbness wakes you at night, consult a clinician promptly for proper night splints and physical therapy.',
    ],
    linkedJobIds: ['software-engineer', 'graphic-designer', 'master-tailor'],
    hazard: 'repetitive_hands',
    sources: [
      {
        label: 'r/cscareerquestions: RSI & Split Keyboards',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFk0gA4J2Y-6yGGkkxEbcZjWo2p0x_PmuqIcCELfm-n_Z4HdPbw7f0SvYGDOZPWcuGxvsX1Ww-21UHnPPeH8XzxED0tr8MxJdGvzKoS7DNWqnVf9h3QKMRoMr0PdI986K6f9fMY8z98yC3VFxpxWiuQIhMuDVhzCMBIQfgCEDONDAEqdMaSVHTY-HzCVBo=',
      },
      {
        label: 'r/ErgoMechKeyboards: Vertical Mouse & Setup',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE4sFUsLeP_qea0uJ8pD8I_YguZ9XQpcPIBmNVfR-nar_uVdsPYKQ718iI4ZiDQtz-Me7unkr41kKCPqssC06Ka_IUp1kq7LqFCF62qzMxI1nomNhiG9HALSlDr3SmhDwgElGeLLg8EchUHmVxoY1-wHwTBhoYtTEwBMiFmX6WBSePtIWRsy2ty_fH0kgdh3NzQ',
      },
      {
        label: 'r/carpaltunnel: Ergonomic Desk Fixes',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH3UcWNl6fhCgQ3YjfyPNc_eREKJrSSkobS6mTHBYp-f5z4UPQOXv45L9aBc9FkfwF6PYsza5hnB9V_0hxhWQ_m164cVqcVQ_pMBo_tT72aAfPwFwgOiDG_EZ6Psu0t-9ljzNMwaXQ3Mq1leAEF9ohWCM0JEtQSAnobOjD4goGI_a4mdWBdI1_qRzuJX5_U22nJ9Ol6ez57eynd',
      },
    ],
  },
  {
    id: 'reddit-drivers-spine',
    title: 'Truck & Delivery Drivers: Road Vibration & Back-Pocket Wallet Myth',
    category: 'reddit',
    sourceLabel: 'r/Truckers · r/Sciatica',
    topicTag: 'Worker Practical Hacks',
    summary:
      'Long-haul and delivery drivers report that continuous seat vibration, dropping down from cabs, and sitting on a back-pocket wallet tilt the pelvis and accelerate lower-back disc pain and sciatica.',
    takeaways: [
      'Move wallets out of your back pocket immediately—an uneven seat pelvis directly aggravates the sciatic nerve.',
      'Step down using 3 points of contact instead of jumping out of truck/van cabs onto compressed lumbar discs.',
      'Shock-absorbing seat pads, lumbar support at the beltline, and short walk breaks every 60 minutes reduce flare-ups.',
    ],
    linkedJobIds: ['long-haul-truck-driver', 'auto-rickshaw-driver', 'warehouse-loader'],
    hazard: 'vibration',
    sources: [
      {
        label: 'r/Truckers: Sciatica & Cab Vibration',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHoWmrX2oAaa_S0grCrSWQE9W4u2QHxDYrCo8TeNQX-mQoOCCWVl06XWqlI9sHAU6B1zSq4_v4fL20iZr4Duatys845W3-ZYB-hhAtjaNTxtU39zdBJmTWR7Q8mNpS65hE9IGoAnxD4KYIWhaeuMr7UMZWnWw==',
      },
      {
        label: 'r/Truckers: Cushions & Lumbar Fixes',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEdtZfWd0V9c65XFTnYhvHoOZC37VjKKFRVVxN1ccFU3KGQ_JzmwaaQ3JHFhoo0gcxMm9V1sXjdBHqrMEd4HcIlM4JkoRXYscPsgz_vp9D1ffKGYSgsT74ftmKEUKJem5SYFb8isCHm8tzOPd7gMlqKLHn432TMBp1sssKPj7mA2IoGSDIyCvXEX11d7xR5kNPovBtMMUyYYdwfPA==',
      },
      {
        label: 'r/Truckers: Breaks & Stretching Routine',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEpeNVmhx5I74XBov4JfTXR1XdjgZGTw6QXu4fJjVvN19qE_aC0zC3WAq4hLRX4WEHzGhEb7-hb7EnF_P0d5rVZfR6VhkwFlPrVEJQa4P-bQRRvl0t-H-cI1ofdYacxcNZjyNavz3RybfzfBwAYFpLvAajbOn4JirVZnV99fqRF8GApDUocmsKNXZLsasn4G8mopPlAo0qbd-cbkpNQ21Q=',
      },
    ],
  },
  {
    id: 'who-iarc-night-shift',
    title: 'Night Shift Work, Circadian Disruption & Sleep Apnea',
    category: 'media',
    sourceLabel: 'WHO / IARC · Medical Media',
    topicTag: 'In The News',
    proofStat: 'IARC Group 2A classification',
    summary:
      'WHO’s cancer research agency (IARC) classifies night shift work as Group 2A ("probably carcinogenic") due to disrupted circadian clocks. Healthcare, emergency, and night freight workers also face heightened sleep apnea and heart strain.',
    takeaways: [
      'Irregular shifts suppress natural melatonin and disrupt blood-sugar and blood-pressure recovery.',
      'Combining night driving with untreated obstructive sleep apnea sharply raises dangerous daytime fatigue.',
      'Blackout rooms, forward-rotating schedules when possible, and routine sleep apnea screening protect long-term health.',
    ],
    linkedJobIds: ['registered-nurse', 'long-haul-truck-driver', 'firefighter'],
    hazard: 'shift_work',
    sources: [
      {
        label: 'NIH: IARC Night Shift Review',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFqLpcl7_nLrof_UvoaKO4jK8faHThwtjpJBeCx4afR0uxtQf58rFbeI1bmm8UbiXb5Gu_RGwKnh1Ckmn0psA0YIrLFCodymDwkv13isS-E5uJqSaJaH6P0TEiUORf6dHzvOa1F4vE=',
      },
      {
        label: 'CAREX Canada: Shift Work Summary',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF7LGRpZHoIRsAY04r7tWeq31BCc8QK5S2Uilre8P_VyiN3du_IueHqnpwpgGschzV99MzTD3ju6JFXyhzgnzBWEAS-ZK8OZLXTKPCHzHD2ZgOlFUpLHROPCUUtSaJXiqih2g==',
      },
      {
        label: 'WHO: Road Safety & Fatigue',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFC31sp-YmfjTw1tkHJBJpDs_KwQKVi4PDiQLRtoKfU_pt1ISAOCkRiYd4umkvl931pPhrlpkxe47o5IJjz4AIsOFN_86BfJnGuNpOTZRdJa9FHO0DfRgeU5nquxf2n4m3RhZBaKVB9hSeo-HoEw8KAqo8pQbqgGD_UcOWInXYtI7Z-5GG9K9Q6_cxfCJRJ0vpipZZD3zOXt0HpvpkJQn3TylzqJU1YAc6W695xuidOvA8HkEHI5nlyqNqK2cKGYUaTzzTsxYYHzLnfjwg=',
      },
    ],
  },
];
