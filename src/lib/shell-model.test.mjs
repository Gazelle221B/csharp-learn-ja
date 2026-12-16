import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commandHint, sameCommand } from './shell-model.mjs';

const data = file => JSON.parse(readFileSync(new URL('../data/missing-semester/' + file, import.meta.url), 'utf8'));

test('記録の全手順に目的があり、長い入力やキー操作を写さずに進める', () => {
  const goals = data('goals.json');
  const { sessions } = data('sessions.json');
  assert.deepEqual(Object.keys(goals).sort(), Object.keys(sessions).sort());
  for (const [id, { steps }] of Object.entries(sessions)) {
    assert.equal(goals[id].length, steps.length, id);
    steps.forEach(({ cmd }, i) => {
      const entry = goals[id][i];
      const goal = entry.goal ?? entry;
      assert.match(goal, /[ぁ-ん]/, id + i);
      assert.notEqual(goal, cmd);
      if (cmd.length > 60 || /\n|<<|press\.sh|[0-9a-f]{16}/.test(cmd)) assert.ok(entry.skip, id + i);
      if (!entry.skip) {
        assert.ok(sameCommand(cmd, cmd), id + i);
        assert.ok(commandHint(cmd));
      }
    });
  }
});

test('余分な区切りの空白と同じ意味の引用符は許す', () => {
  assert.ok(sameCommand(' echo  "hello"  shell ', "echo hello 'shell'"));
  assert.ok(sameCommand("echo 'hello     shell'", 'echo "hello     shell"'));
  assert.ok(sameCommand('cat a|sort>out', 'cat a | sort > out'));
  assert.ok(sameCommand('echo "a b"', 'echo a\\ b'));
  assert.ok(sameCommand('echo "a"b', 'echo ab'));
  assert.ok(sameCommand('echo "$name"', 'echo $name'));
  assert.ok(sameCommand('echo "$?"', 'echo $?'));
  assert.ok(sameCommand('git show "HEAD~1"', 'git show HEAD~1'));
  assert.ok(sameCommand("git cat-file -p 'HEAD^{tree}'", 'git cat-file -p HEAD^{tree}'));
  assert.ok(sameCommand('name="learner"', 'name=learner'));
  assert.match(commandHint('LOG_LEVEL=debug dotnet run log.cs'), /dotnet/);
});

test('1つの引数の中の空白、展開の有無、出力先や未完の引用符を区別する', () => {
  for (const [input, answer] of [
    ['echo "a  b"', 'echo "a b"'], ['echo "a b"', 'echo a b'], ['echo "a', 'echo a'],
    ["echo '$name'", 'echo "$name"'], ['ls "*.txt"', 'ls *.txt'], ['echo ""', 'echo'],
    ['run 2 > a', 'run 2> a'], ['echo a > a', 'echo a >> a'], ['echo "|" a', 'echo | a'],
    ['"name"=learner', 'name=learner'], ["echo '$?'", 'echo $?'], ['cd "~"', 'cd ~'],
    ['echo "{a,b}"', 'echo {a,b}'], ['echo "{1..3}"', 'echo {1..3}'],
  ]) assert.ok(!sameCommand(input, answer), input);
});
