const truth = (value) => value ? 'True' : 'False';
const isBlank = (n) => n > 0 && n < 21 && n % 5 === 4;

function compare(n, operator) {
    const a = n + 2;
    const offsets = operator === '<' ? [0, 1, -1, 2, -2, 0, 3]
        : operator === '<=' ? [0, -1, 2, -2, -1, 1, -3]
        : [0, 2, -1, 0, 1, -2, 0];
    const offset = offsets[n % offsets.length];
    const b = a + (operator === '<' && isBlank(n) && offset === 0 ? 1 : offset);
    const result = operator === '==' ? a === b
        : operator === '!=' ? a !== b
        : operator === '<' ? a < b : a <= b;
    const meaning = {
        '==': '同じ', '!=': '異なる', '<': '右より小さい', '<=': '右以下',
    }[operator];
    const question = {
        code: `Console.WriteLine(${a} ${operator} ${b});`,
        answer: truth(result),
        choices: ['True', 'False'],
        hint: operator === '<=' ? '同じ数も「以下」に含めます。' : '左右の数を先に見比べます。',
        why: `${a}は${b}と比べて「${meaning}」という条件が${result ? '成り立つ' : '成り立たない'}ので、${truth(result)}です。`,
    };
    if (isBlank(n) && operator !== '<=' && operator !== '==') {
        const alternatives = operator === '<' ? ['<', '>'] : ['==', '!='];
        question.code = `Console.WriteLine(${a} □ ${b});`;
        question.out = question.answer;
        question.answer = operator;
        question.choices = alternatives;
    } else if (isBlank(n) && operator === '<=') {
        question.code = `Console.WriteLine(${a} □ ${a});`;
        question.out = 'True';
        question.answer = '<=';
        question.choices = ['<', '<='];
        question.why = `${a}と${a}は同じです。同じ数も含む <= ならTrueになります。`;
    }
    return question;
}

function assignedQuestion(n, code, output, hint, why, value) {
    const question = { code, answer: String(output), hint, why };
    if (isBlank(n)) {
        question.code = code.replace(
            new RegExp(`int (value|result|count|total) = ${value};`),
            'int $1 = □;',
        );
        question.answer = String(value);
        question.out = String(output);
    }
    return question;
}

export const flow = [
    {
        id: 16, title: '同じかくらべる', page: 'get-started/06-operators',
        intro: '条件が合うと True（はい）、合わないと False（いいえ）と表示されます。== は「左右が同じか」を調べます。3 == 3 は True です。',
        make(n) { return compare(n, '=='); },
    },
    {
        id: 17, title: '違うかくらべる', page: 'get-started/06-operators',
        intro: '!= は左右が違えばTrue、同じならFalseになります。たとえば 3 != 3 はFalseです。',
        make(n) { return compare(n, '!='); },
    },
    {
        id: 18, title: '小さいかくらべる', page: 'get-started/06-operators',
        intro: '< は左が右より小さいとTrueになります。> は左が右より大きいとTrueになります。同じ数どうしでは、どちらもFalseです。',
        make(n) { return compare(n, '<'); },
    },
    {
        id: 19, title: '同じ数も含める', page: 'get-started/06-operators',
        intro: '<= は左が右以下ならTrueになります。4 <= 4 も True です。反対に、>= は左が右以上かを調べます。',
        make(n) { return compare(n, '<='); },
    },
    {
        id: 20, title: '両方を確かめる', page: 'get-started/06-operators',
        intro: '&& は両方の条件がTrueのときだけTrueになります。かっこでそれぞれの条件を囲めます。',
        make(n) {
            const a = n + 3;
            const b = a + [1, 0, 2, -1, 0, 1][n % 6];
            const c = a + [0, 1, 2, -1, 1, 0][n % 6];
            const result = a <= b && c !== b;
            return {
                code: `Console.WriteLine((${a} <= ${b}) && (${c} != ${b}));`,
                answer: truth(result), choices: ['True', 'False'],
                hint: 'かっこの中を別々に確かめ、両方がTrueか見ます。',
                why: `左の条件は${truth(a <= b)}、右の条件は${truth(c !== b)}です。両方がTrue${result ? 'なのでTrue' : 'ではないのでFalse'}です。`,
            };
        },
    },
    {
        id: 21, title: '条件が合えば変える', page: 'control-flow/01-if',
        intro: 'if (条件) { 命令 } は、条件がTrueのときだけ中の命令を実行します。Falseなら中を飛ばします。',
        make(n) {
            const a = n + 2;
            const limit = a + [1, 0, -1, 2, -2][n % 5];
            const start = n + 4;
            const add = n % 3 + 1;
            const active = a < limit;
            const output = start + (active ? add : 0);
            return assignedQuestion(n,
                `int number = ${a};\nint value = ${start};\nif (number < ${limit})\n{\n    value = value + ${add};\n}\nConsole.WriteLine(value);`,
                output, '条件がFalseなら、valueは変わりません。',
                `${a} < ${limit}は${truth(active)}です。${active ? `${start}に${add}を足す` : `${start}のままにする`}ので、${output}です。`, start);
        },
    },
    {
        id: 22, title: '二つの道に分ける', page: 'control-flow/01-if',
        intro: 'else { 命令 } は、ifの条件がFalseのときに実行します。ifとelseの片方だけを通ります。',
        make(n) {
            const a = n + 3;
            const limit = a + [0, 1, -1, 2, -2][n % 5];
            const start = n + 5;
            const add = a <= limit ? 2 : 5;
            return assignedQuestion(n,
                `int number = ${a};\nint value = ${start};\nif (number <= ${limit})\n{\n    value = value + 2;\n}\nelse\n{\n    value = value + 5;\n}\nConsole.WriteLine(value);`,
                start + add, '条件を調べて、通る道を一つ選びます。',
                `${a} <= ${limit}は${truth(a <= limit)}なので、${a <= limit ? 'if' : 'else'}の中を通ります。${start}に${add}を足して${start + add}です。`, start);
        },
    },
    {
        id: 23, title: '順に条件を調べる', page: 'control-flow/01-if',
        intro: 'else ifで、前の条件がFalseだったときの条件を追加します。上から調べ、最初にTrueになった道だけを通ります。',
        make(n) {
            const lower = n + 2;
            const upper = lower + 3;
            const score = lower + [-1, 0, 2, 3, 4, 1][n % 6];
            const start = (n * 3 % 23) + 1;
            const add = score < lower ? 1 : score < upper ? 2 : 3;
            return assignedQuestion(n,
                `int score = ${score};\nint value = ${start};\nif (score < ${lower})\n{\n    value = value + 1;\n}\nelse if (score < ${upper})\n{\n    value = value + 2;\n}\nelse\n{\n    value = value + 3;\n}\nConsole.WriteLine(value);`,
                start + add, '最初にTrueになる条件が見つかったら、その道だけ通ります。',
                `${score}は${score < lower ? `${lower}より小さいので最初のif` : score < upper ? `${lower}以上で${upper}より小さいのでelse if` : `${upper}以上なのでelse`}を通ります。${start}に${add}を足して${start + add}です。`, start);
        },
    },
    {
        id: 24, title: '範囲に入るか調べる', page: 'control-flow/01-if',
        intro: '下限 <= 数 && 数 <= 上限で、両端を含む範囲を調べます。たとえば 2 <= 3 && 3 <= 5 はTrueです。',
        make(n) {
            const lower = n + 2;
            const upper = lower + 3;
            const value = lower + [-1, 0, 1, 3, 4, 2][n % 6];
            const start = n + 4;
            const inside = lower <= value && value <= upper;
            const add = inside ? 1 : 4;
            return assignedQuestion(n,
                `int number = ${value};\nint result = ${start};\nif (${lower} <= number && number <= ${upper})\n{\n    result = result + 1;\n}\nelse\n{\n    result = result + 4;\n}\nConsole.WriteLine(result);`,
                start + add, '下限と上限の両方を確かめます。端の数も含めます。',
                `${value}は${lower}から${upper}の範囲${inside ? '内' : '外'}なので、${inside ? 'if' : 'else'}を通ります。${start}に${add}を足して${start + add}です。`, start);
        },
    },
    {
        id: 25, title: '値で道を選ぶ', page: 'control-flow/02-switch',
        intro: 'switchは値と同じcaseの道を選びます。breakでその道を終えます。一致するcaseがなければdefaultを通ります。',
        make(n) {
            const first = n + 2;
            const chosen = first + [0, 1, 2, 1, 0, 3][n % 6];
            const start = n + 3;
            const add = chosen === first ? 2 : chosen === first + 1 ? 4 : 6;
            return assignedQuestion(n,
                `int choice = ${chosen};\nint value = ${start};\nswitch (choice)\n{\n    case ${first}:\n        value = value + 2;\n        break;\n    case ${first + 1}:\n        value = value + 4;\n        break;\n    default:\n        value = value + 6;\n        break;\n}\nConsole.WriteLine(value);`,
                start + add, 'switchの値と同じcaseを探します。',
                `${chosen === first || chosen === first + 1 ? `case ${chosen}` : 'default'}を通ります。${start}に${add}を足して${start + add}です。`, start);
        },
    },
    {
        id: 26, title: '決めた回数くり返す', page: 'control-flow/03-loops',
        intro: 'for (最初; 続ける条件; 毎回の更新)で中の命令をくり返します。iを0から1ずつ増やし、条件がFalseになったら終わります。',
        make(n) {
            const count = n % 5 + 2;
            const start = n + 1;
            const step = Math.floor(n / 5) + 1;
            return assignedQuestion(n,
                `int value = ${start};\nfor (int i = 0; i < ${count}; i = i + 1)\n{\n    value = value + ${step};\n}\nConsole.WriteLine(value);`,
                start + count * step, 'iは0から始まります。条件を満たすiを書き並べます。',
                `iは0から${count - 1}までなので${count}回くり返します。${start}に${step}を${count}回足して${start + count * step}です。`, start);
        },
    },
    {
        id: 27, title: '回数を数える', page: 'control-flow/03-loops',
        intro: '回数を数える変数を用意し、中を通るたびに1を足します。iが始まる数と、くり返す回数は別に考えます。',
        make(n) {
            const first = n + 1;
            const count = n % 5 + 1;
            const inclusive = n % 2 === 1;
            const end = first + count - (inclusive ? 1 : 0);
            const operator = inclusive ? '<=' : '<';
            const start = n % 3;
            return assignedQuestion(n,
                `int count = ${start};\nfor (int i = ${first}; i ${operator} ${end}; i = i + 1)\n{\n    count = count + 1;\n}\nConsole.WriteLine(count);`,
                start + count, 'iが条件を満たす回数だけ、countに1を足します。',
                `iは${first}から${first + count - 1}までで${count}回です。countは${start}から始まるので${start + count}です。`, start);
        },
    },
    {
        id: 28, title: '順番に足し合わせる', page: 'control-flow/03-loops',
        intro: 'くり返しの中でtotal = total + iと書くと、その回のiを足せます。iが1、2、3なら、順に1、2、3を足します。',
        make(n) {
            const first = n + 1;
            const count = n % 4 + 2;
            const last = first + count - 1;
            const start = n % 3;
            const terms = Array.from({ length: count }, (_, i) => first + i);
            const output = start + terms.reduce((sum, value) => sum + value, 0);
            return assignedQuestion(n,
                `int total = ${start};\nfor (int i = ${first}; i <= ${last}; i = i + 1)\n{\n    total = total + i;\n}\nConsole.WriteLine(total);`,
                output, '毎回のiを書き並べ、totalに順番に足します。',
                `iは${terms.join('、')}です。${start}に${terms.join('と')}を順に足して${output}です。`, start);
        },
    },
    {
        id: 29, title: '条件の間くり返す', page: 'control-flow/03-loops',
        intro: 'while (条件)は、条件がTrueの間だけ中をくり返します。中で変数を更新し、毎回の初めに条件を調べ直します。',
        make(n) {
            const start = n + 1;
            const limit = start + [3, 0, 4, 5, 2, 1][n % 6];
            const step = n % 2 + 1;
            const count = Math.ceil((limit - start) / step);
            const output = start + count * step;
            return {
                code: `int value = ${start};\nwhile (value < ${limit})\n{\n    value = value + ${step};\n}\nConsole.WriteLine(value);`,
                answer: String(output), hint: '更新するたびに、まだ条件がTrueか確かめます。',
                why: `${start}から${step}ずつ${count}回増やすと${output}になります。${output} < ${limit}はFalseなので、そこで終わります。`,
            };
        },
    },
    {
        id: 30, title: '合うものだけ数える', page: 'control-flow/03-loops',
        intro: 'くり返しの中にもifを書けます。毎回のiを調べ、条件に合う回だけcountに1を足します。',
        make(n) {
            const first = n + 1;
            const last = first + 3;
            const limit = first + [-1, 0, 2, 3, 4, 1][n % 6];
            const start = n % 3;
            const matches = Math.max(0, Math.min(4, limit - first));
            return assignedQuestion(n,
                `int count = ${start};\nfor (int i = ${first}; i <= ${last}; i = i + 1)\n{\n    if (i < ${limit})\n    {\n        count = count + 1;\n    }\n}\nConsole.WriteLine(count);`,
                start + matches, 'iを一つずつ進め、ifがTrueになった回だけ数えます。',
                `iは${first}から${last}までです。${limit}より小さい回は${matches}回なので、countは${start}から${start + matches}になります。`, start);
        },
    },
];
