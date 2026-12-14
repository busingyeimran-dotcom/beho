import type { SellerCustomQA } from './types';

/**
 * Curated, seller-approved offline Q&A knowledge crafted specifically for OptiTech Mobile Store.
 * Strictly grounded in verified catalog & showroom facts from `src/data/catalog.ts`.
 * Never invents prices, discounts, return policies, or unverified delivery charges.
 */
export function buildOptiTechApprovedQA(sellerId: string): SellerCustomQA[] {
  const now = Date.now();
  return [
    {
      id: `${sellerId}::optitech-qa::dell-battery`,
      sellerId,
      productId: 'dell-gen10',
      question: 'What is the battery health and cycle count of the Laptop Dell XPS?',
      questionVariants: [
        'battery and cycles',
        'battery health',
        'how is the battery',
        'charge cycles',
        'battery life dell xps',
        'batule eri etya',
        'obulamu bwa batule',
      ],
      answer:
        'The Laptop Dell XPS (10th Gen) has a 68 Wh internal battery with 114 recorded charge cycles and 89% original design capacity remaining.',
      answerLg:
        'Laptop Dell XPS (10th Gen) erina batule ya 68 Wh eriko emirundi 114 egy’okuchajinga ng’ekyali ku bulamu bwa bitundu 89 ku 100.',
      language: 'both',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${sellerId}::optitech-qa::dell-charger`,
      sellerId,
      productId: 'dell-gen10',
      question: 'Does the Laptop Dell XPS come with an original charger?',
      questionVariants: [
        'included charger',
        'does it come with a charger',
        'power adapter',
        'what charger is included',
        'ejja ne chaja',
        'chaja erimu',
      ],
      answer:
        'Yes. A 65W Dell Original USB-C Power Adapter with grounded brick and cord is included with the Laptop Dell XPS (10th Gen) at no extra cost.',
      answerLg:
        'Yee. Ejja ne chaja entuufu eya 65W Dell Original USB-C Power Adapter ng’ogenda nayo ku bbeeyi y’emu.',
      language: 'both',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${sellerId}::optitech-qa::dell-wear`,
      sellerId,
      productId: 'dell-gen10',
      question: 'Are there any faults, scratches, or refurbished parts on the Laptop Dell XPS?',
      questionVariants: [
        'any cosmetic wear',
        'any faults or scratches',
        'what was refurbished',
        'upgraded parts',
        'condition report',
        'eriko ekizibu kyonna',
        'eriko enkwagulo',
      ],
      answer:
        'Verified 3D inspection report for Laptop Dell XPS (10th Gen): Grade A refurbished with a new 512GB Gen3 NVMe SSD upgrade, fresh Arctic thermal paste, and a cleaned cooling fan. The only disclosed cosmetic note is subtle satin key and palmrest shine on the right palmrest deck from office typing.',
      answerLg:
        'Alipoota y’okukebera mu 3D ku Laptop Dell XPS (10th Gen): Grade A eyatereezebwa obulungi n’eteekebwamu 512GB Gen3 NVMe SSD empya n’okulongoosa cooling fan. Ekirabikako kyokka kwe kumasamasa okutono ku palmrest okuva ku kukozesa mu ofiisi.',
      language: 'both',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${sellerId}::optitech-qa::instore-inspection`,
      sellerId,
      question: 'Can I inspect the laptop or phone physically at OptiTech Mobile Store?',
      questionVariants: [
        'can i inspect in store',
        'visit your shop',
        'physical inspection',
        'test before buying',
        'nsobola okujja mu dduuka okukebera',
        'nkebeere mu maaso',
      ],
      answer:
        'Yes. You can visit OptiTech Mobile Store on Kampala Road, Kampala (Mon – Sat, 8:30 AM – 8:00 PM) for in-person inspection before paying. Call +256 700 412 890 to reserve a unit.',
      answerLg:
        'Yee. Osobola okujja ku OptiTech Mobile Store ku Kampala Road (Mmande – Lwomukaaga, 8:30 AM – 8:00 PM) okukebera ekintu mu maaso nga tonnasasula. Kuba +256 700 412 890.',
      language: 'both',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${sellerId}::optitech-qa::trade-in`,
      sellerId,
      question: 'Does OptiTech accept trade-ins or device swaps?',
      questionVariants: [
        'trade in',
        'can i swap my old laptop or phone',
        'exchange my device',
        'mukkiriza okuwanyisa',
      ],
      answer:
        'OptiTech evaluates trade-in devices in person at our Kampala Road store after running hardware diagnostics. Please bring your current device or contact +256 700 412 890 for a store check.',
      answerLg:
        'OptiTech ekebera ekyuma ky’oyagala okuwanyisa mu maaso ku dduuka lyaffe ku Kampala Road oluvannyuma lw’okukebera embeera yakyo. Tuukirira +256 700 412 890.',
      language: 'both',
      verificationStatus: 'seller_approved',
      createdAt: now,
      updatedAt: now,
    },
  ];
}
