/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WrongQuestion } from "./types";

export interface SamplePreset {
  subject: string;
  title: string;
  description: string;
  knowledgePoint: string;
  difficulty: "简单" | "中等" | "困难";
  ocrText: string;
  correctAnswer: string;
  options?: string[];
  similarQuestions: {
    id: string;
    questionText: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }[];
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    subject: "数学",
    title: "一元二次方程根的个数讨论",
    description: "二次项系数含有未知数时，漏掉讨论二次项系数为0的经典易错题。",
    knowledgePoint: "一元二次方程根的判别式",
    difficulty: "困难",
    ocrText: "已知关于x的方程 (a-1)x² - 2x + 1 = 0 有实数根，求实数a的取值范围。",
    correctAnswer: "a ⩽ 2 且 a ≠ 1",
    options: [],
    similarQuestions: [
      {
        id: "math-sim-1",
        questionText: "已知关于x的方程 (k+2)x² + 4x + 1 = 0 有唯一实数解，求k的值。",
        options: [],
        correctAnswer: "k = 2 或 k = -2",
        explanation: "【易错点专项提醒】\n1. **漏掉二次项系数为0讨论**：当二次项系数 k+2 = 0，即 k = -2 时，原方程变为 4x + 1 = 0，此为一元一次方程，显然有唯一实数根 x = -0.25。这一点极具欺骗性，考场上极易漏掉。\n2. **判别式法**：当 k+2 ≠ 0 时，原方程是一元二次方程。有唯一解即判别式 Δ = 16 - 4(k+2) = 0，解得 k = 2。\n3. **综合结论**：最终答案必须包含 k = 2 和 k = -2 两种情况。"
      },
      {
        id: "math-sim-2",
        questionText: "关于x的方程 px² - 2(p-1)x + (p-2) = 0，若方程只有实数根，求实数p的数域范围。",
        options: [
          "A. p ⩾ 0",
          "B. p ⩾ -1",
          "C. 全体实数",
          "D. p ⩽ 2"
        ],
        correctAnswer: "C. 全体实数",
        explanation: "【易错点专项提醒】\n1. **代数式分类讨论**：当 p = 0 时，方程转为一元一次方程 2x - 2 = 0 有解 x = 1，满足条件。\n2. **判别式计算**：当 p ≠ 0 时，计算 Δ = 4(p-1)² - 4p(p-2) = 4(p² - 2p + 1) - 4p² + 8p = 4 > 0。由于 Δ 始终恒大于0，所以一元二次方程必有两个不等的实数根。\n3. **易错分析**：很多学生会套用 Δ ⩾ 0 并把 p 作为分母列不等式进行无谓的繁杂计算，忽略了本题不管 p 取任何实数，方程均存在实根的事实。"
      },
      {
        id: "math-sim-3",
        questionText: "已知关于x的方程 mx² - (2m+1)x + m = 0，若该方程有两个不相等的实数根，求m的取值范围。",
        options: [],
        correctAnswer: "m > -0.25 且 m ≠ 0",
        explanation: "【易错点专项提醒】\n1. **二次项系数不为0限制**：本题点明“有两个不相等实根”，隐含此方程必为一元二次方程，故 mx² 的系数 m **绝不可为 0**（若 m = 0 后，一元一次方程仅有一个根，无法构成两个）。\n2. **判别式不等式**：Δ = (2m+1)² - 4m² = 4m + 1 > 0，解得 m > -0.25。\n3. **最终限制合并**：故最终解集为 m > -0.25 且 m ≠ 0。常见错误是直接得出 m > -0.25 却忘记排除 0 导致丢分。"
      }
    ]
  },
  {
    subject: "英语",
    title: "现在完成时与一般过去时混淆",
    description: "考察标志性时间状语 time markers 导致的完成时误用。",
    knowledgePoint: "现在完成时态",
    difficulty: "中等",
    ocrText: "I have known Tom for five years. We first met when we ______ in high school.\n(A. have been  B. were  C. had been  D. are)",
    correctAnswer: "B. were",
    options: ["A. have been", "B. were", "C. had been", "D. are"],
    similarQuestions: [
      {
        id: "eng-sim-1",
        questionText: "Mr. Brown ______ here since 2018, but he ______ in Chicago for three years before that.",
        options: [
          "A. has lived; lived",
          "B. lived; has lived",
          "C. has lived; has lived",
          "D. lived; lived"
        ],
        correctAnswer: "A. has lived; lived",
        explanation: "【易错点专项提醒】\n1. **分段时态考查**：前半句含有 'since 2018' 标志性词，表示动作从过去持续到现在，使用**现在完成时 (has lived)**。\n2. **脱离现在的过去状态**：后半句 'before that' 表示在2018年来这里之前的经历，这三年的芝加哥居住经历已经彻底结束，与当前并无关联，必须使用**一般过去时 (lived)**，极易错选为 has lived 造成‘一干到底’的思维陷阱。"
      },
      {
        id: "eng-sim-2",
        questionText: "— Where is your sister, Amy?\n— She ______ to the library. She ______ there an hour ago.",
        options: [
          "A. has been; went",
          "B. has gone; went",
          "C. went; has gone",
          "D. has gone; has gone"
        ],
        correctAnswer: "B. has gone; went",
        explanation: "【易错点专项提醒】\n1. **have gone to 与 have been to 的经典区别**：'has gone' 表示去了未归，'has been' 表示去过已回。答语提到人目前不在，去图书馆了，故为 has gone。\n2. **过去时间点锁定**：后半句含有极其明确的过去时间状语 'an hour ago'，凡是含有 ago, yesterday, in 2020 等明确过去时间词的句子，**绝对不能使用现在完成时态**，必须用一般过去时 (went)。"
      },
      {
        id: "eng-sim-3",
        questionText: "My uncle ______ many places of interest in Beijing since he arrived last Tuesday.",
        options: [
          "A. visited",
          "B. has visited",
          "C. had visited",
          "D. visits"
        ],
        correctAnswer: "B. has visited",
        explanation: "【易错点专项提醒】\n1. **since 主从句时态配合**：'since + 过去时间起点状语从句'，主句通常采用现在完成时。这里 since 后接一般过去时从句 (since he arrived)，主句需要用现在完成时，表示‘自从上周二到达以来，他已经参观了...’。\n2. **常见错误**：误以为 seeing arrived 是过去，把主句也用成一般过去时 visited，忽略了 since 所引导的跨时间轴跨度。"
      }
    ]
  },
  {
    subject: "物理",
    title: "串并联电路电阻与电流计算",
    description: "混合并联与串联电路中，对等效电阻与分流定律的混淆导致阻值求解错误。",
    knowledgePoint: "欧姆定律及其应用",
    difficulty: "中等",
    ocrText: "如图所示电路中，已知电阻 R₁=10Ω，电阻 R₂=20Ω 并联连接在电压恒定为6V的电源两端。求通过电路的总电流及并联总电阻各是多少？",
    correctAnswer: "总电流 I=0.9A，总等效电阻 R≈6.67Ω",
    options: [],
    similarQuestions: [
      {
        id: "phy-sim-1",
        questionText: "将两个阻值分别为 R₁ = 30Ω 和 R₂ = 60Ω 的电阻并联接在某电源两端。已知干路中的总电流为 0.6A，求通过 R₁ 的电流是多少安培？",
        options: [],
        correctAnswer: "0.4A",
        explanation: "【易错点专项提醒】\n1. **并联分流成反比**：在并联电路中，各支路电流之比等于其电阻的反比，即 I₁/I₂ = R₂/R₁ = 60/30 = 2。因此，阻值较小的 R₁ 反而分配到了较大的电流比例。\n2. **总路电流公式**：I_total = I₁ + I₂ = I₁ + 0.5 * I₁ = 1.5 * I₁。解得 I₁ = 0.6A / 1.5 = 0.4A。\n3. **经典误区**：有些学生直接用总电流乘以 R₁ 占总电阻和的比例（R₁/(R₁+R₂)），误求为 0.2A。记住阻值小的流过的电流大！"
      },
      {
        id: "phy-sim-2",
        questionText: "两个电阻 R₁ 和 R₂，如果并联在一起，它们的等效电阻是 8Ω；若将它们串联在一起，等效电阻是 36Ω。已知 R₁ > R₂，求电阻 R₁ 的阻值大小。",
        options: [
          "A. 12Ω",
          "B. 18Ω",
          "C. 24Ω",
          "D. 30Ω"
        ],
        correctAnswer: "C. 24Ω",
        explanation: "【易错点专项提醒】\n1. **公式连立列方程**：串联公式为 R₁ + R₂ = 36；并联公式为 (R₁ * R₂) / (R₁ + R₂) = 8。代入得 R₁ * R₂ = 8 * 36 = 288。\n2. **求解一元二次方程**：解 x² - 36x + 288 = 0，可因式分解为 (x-12)(x-24) = 0。因为 R₁ > R₂，所以 R₁ = 24Ω，R₂ = 12Ω。\n3. **思维疏忽**：不仔细读题中 R₁ > R₂ 的限定，在填空时随便写了一个 12Ω 导致完全失分。"
      },
      {
        id: "phy-sim-3",
        questionText: "一只标有'6V, 3W'字样的灯泡L与一个阻值为 12Ω 的定值电阻R串联接入电路中，为使灯泡安全且正常发光，电源电压最高应该提高到多少伏特？",
        options: [],
        correctAnswer: "12V",
        explanation: "// 精细欧姆定律计算\n1. **灯泡额定参数分析**：灯泡正常工作时的电流为 I = P/U = 3W / 6V = 0.5A。灯泡自身电阻为 R_L = U²/P = 36 / 3 = 12Ω。\n2. **串联电路最高耐压**：将灯L与电阻R（12Ω）串联。由于灯泡正常工作时电流最高不能超过 0.5A，因此串联电路的最大许用电流为 0.5A。此时，电路的总电阻 R_total = R_L + R = 12 + 12 = 24Ω。\n3. **电源上限电压**：U_max = I * R_total = 0.5A * 24Ω = 12V。\n4. **【易错点提醒】**：部分学生误将定值电阻的最大安全电压、或者直接将 6V 加上电阻分配在 3W 时的其他杂乱电压，没有理清“正常工作”即“限定电路主电流为灯泡额定电流 0.5A”这一物理核心约束逻辑。"
      }
    ]
  }
];
