import type { VizModule } from '../index';
import { mountPlayer } from '../_lib/player';
import { arrow, box, canvas, label } from '../_lib/svg';
import { palette } from '../_lib/palette';

const frac = (x: number) => x - Math.floor(x);
const weights = (u: number, v: number, second: boolean) => {
  const x = Math.abs(2 * frac(u * 10 + (second ? 0.25 : 0)) - 1);
  const y = Math.abs(2 * frac(v * 10 + (second ? 0.25 : 0)) - 1);
  return [(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y];
};
const n = (v: number) => v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
const examples = {
  rotation: {
    title: '右向きに進む模様の読み取り先',
    notes: [0, 0.5, 1, 1.5, 2].map(t => `時刻${t}秒。方向(1,0)、速度0.5、繰り返し3。UV(0.2,0.4)を回すと(-0.4,0.2)、時間を引いて3倍すると(-1.2,${n((0.2-t*0.5)*3)})です。`),
  },
  weights: {
    title: '四つの水面を足す割合',
    notes: [0.1, 0.1125, 0.125, 0.1375, 0.15, 0.1625, 0.175, 0.1875, 0.2].map(u => {
      const w = weights(u, 0.1375, false);
      return `U=${u}、V=0.1375、区画数10。A ${n(w[0]!)}、B ${n(w[1]!)}、C ${n(w[2]!)}、D ${n(w[3]!)}。四つを足すと1です。`;
    }),
  },
  centers: {
    title: '半区画ずらした四つの採取点',
    notes: ['UV(0.125,0.1375)を10倍すると(1.25,1.375)。まずAの中心(0.15,0.15)を使います。', 'Bは横へ半区画ずらします。採取点は(0.1,0.15)です。', 'Cは縦へ半区画ずらします。採取点は(0.15,0.1)です。', 'Dは両方ずらします。採取点は(0.1,0.1)です。'],
  },
  dual: {
    title: '四分の一区画ずれた格子を重ねる',
    notes: [0.1, 0.1125, 0.125, 0.1375, 0.15, 0.1625, 0.175].map(u => `U=${u}、V=0.1375。下の格子は10倍した位置へ0.25を足します。左右の割合の山が重なる場所をずらし、最後に両方を半分ずつ足します。`),
  },
  scale: {
    title: '速さから細かさと高さを求める',
    notes: [0.2, 0.4, 0.55, 0.7, 0.9].map(speed => `Bの速度${speed} × Flow Strength 0.1 = ${n(speed*0.1)}。細かさは3 + ${n(speed*0.1)} × 50 = ${n(3+speed*5)}。高さの倍率は0.25 + ${n(speed*0.1)} × 0.75 = ${n(0.25+speed*0.075)}です。`),
  },
  ripples: {
    title: '高さの模様を読み取る位置が動く',
    notes: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75].map(t => `方向(0,1)、速度0.5、繰り返し3。元のV=0.4から時刻${t} × 0.5を引き、3倍したV=${n((0.4-t*0.5)*3)}で模様を読みます。`),
  },
};

function path(svg: SVGSVGElement, d: string, color: string) {
  const p = document.createElementNS(svg.namespaceURI, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', color);
  p.setAttribute('stroke-width', '2');
  svg.append(p);
}

export default {
  title: '方向を持つ流れの数値',
  summary: '回転した読み取り先、半区画重なる四つの重み、二重格子のずれを数値と図で追います。',
  mount(el, ctx, props = {}) {
    const kind = typeof props.kind === 'string' && Object.hasOwn(examples, props.kind)
      ? props.kind as keyof typeof examples : 'weights';
    const example = examples[kind];
    return mountPlayer(el, ctx, {
      title: example.title,
      summary: example.notes.join(' '),
      steps: () => example.notes,
      render(stage, step, width) {
        const svg = canvas(stage, width, 440, example.notes[step]!);
        const margin = 16, inner = width - 32;
        if (kind === 'weights' || kind === 'dual') {
          const u = [0.1,0.1125,0.125,0.1375,0.15,0.1625,0.175,0.1875,0.2][step]!;
          const w = weights(u,0.1375,false);
          label(svg,width/2,24,`U ${u} / V 0.1375`,{align:'middle',bold:true});
          if (kind === 'weights') {
            const size = Math.min(inner/2 - 7,145);
            for(let i=0;i<4;i++) {
              const x = width/2 - size - 6 + (i%2)*(size+12);
              const y = 55 + Math.floor(i/2)*130;
              box(svg,x,y,size,112,[['A','B','C','D'][i]!,`${n(w[i]!)} = ${n(w[i]!*100)}%`],i===0?'accent':i===3?'warning':'value');
            }
            label(svg,width/2,338,`${w.map(v=>n(v)).join(' + ')} = 1`,{align:'middle',bold:true,size:12});
            label(svg,width/2,374,'この割合で傾きと高さを足す',{align:'middle'});
            label(svg,width/2,407,'境目では一方の重みが0になる',{align:'middle',size:12});
          } else {
            for(let grid=0;grid<2;grid++) {
              const top = 65 + grid*150;
              const weightsNow=weights(u,0.1375,grid===1);
              label(svg,margin,top,grid===0?'格子A：ずれ0':'格子B：ずれ0.25',{bold:true});
              const barY=top+28;
              let start=margin;
              weightsNow.forEach((v,i)=> {
                if(v>0) box(svg,start,barY,inner*v,54,[],i===0?'accent':i===3?'warning':'value');
                start+=inner*v;
              });
              label(svg,width/2,top+102,weightsNow.map((v,i)=>`${['A','B','C','D'][i]} ${n(v)}`).join(' / '),{align:'middle',size:12});
            }
            label(svg,width/2,393,'最終値 = (格子A + 格子B) × 0.5',{align:'middle',bold:true,size:12});
          }
          return;
        }
        if(kind==='centers') {
          const size=Math.min(inner,285), left=(width-size)/2, top=68;
          for(let i=0;i<3;i++) {
            const p=i*size/2;
            path(svg,`M ${left+p} ${top} V ${top+size} M ${left} ${top+p} H ${left+size}`,palette.neutral);
          }
          const positions=[[0.15,0.15],[0.1,0.15],[0.15,0.1],[0.1,0.1]];
          positions.forEach(([u,v],i)=>{
            if(i>step)return;
            const x=left+(u!-0.075)/0.1*size,y=top+(0.175-v!)/0.1*size;
            box(svg,x-16,y-16,32,32,[['A','B','C','D'][i]!],i===step?'accent':'neutral');
          });
          const x=left+0.5*size,y=top+0.375*size;
          arrow(svg,x-22,y-22,x,y,'warning');
          label(svg,width/2,28,'赤い矢印の先が元のUV',{align:'middle',bold:true});
          label(svg,width/2,386,`${['A','B','C','D'][step]}の中心 = (${positions[step]!.map(v=>n(v!)).join(', ')})`,{align:'middle',bold:true});
          label(svg,width/2,414,'四点とも、区画の中央で方向を読む',{align:'middle',size:12});
          return;
        }
        if(kind==='scale') {
          const speed=[0.2,0.4,0.55,0.7,0.9][step]!;
          box(svg,margin,30,inner,65,[`B速度 ${speed}`,`強さ0.1を掛ける → ${n(speed*0.1)}`],'accent');
          arrow(svg,width/2,99,width/2,125,'accent');
          box(svg,margin,132,inner,75,[`繰り返し ${n(3+speed*5)}`,`3 + ${n(speed*0.1)} × 50`],'value');
          arrow(svg,width/2,213,width/2,236,'value');
          box(svg,margin,243,inner,75,[`高さ倍率 ${n(0.25+speed*0.075)}`,`0.25 + ${n(speed*0.1)} × 0.75`],'reference');
          const count=3+speed*5;
          let d='';
          for(let i=0;i<=160;i++)d+=`${i===0?'M':'L'} ${margin+inner*i/160} ${375-Math.sin(i/160*count*Math.PI*2)*20}`;
          path(svg,d,palette.accent);
          label(svg,width/2,421,'速い所ほど細かく、傾きも強くなる',{align:'middle',size:12});
          return;
        }
        if(kind==='rotation') {
          const t=[0,0.5,1,1.5,2][step]!;
          label(svg,width/2,25,`時刻 ${t}秒・方向(1,0)`,{align:'middle',bold:true});
          box(svg,margin,62,inner,64,['元のUV (0.2, 0.4)','向きだけを先にそろえる'],'neutral');
          arrow(svg,width/2,132,width/2,159,'accent');
          box(svg,margin,166,inner,64,['回したUV (-0.4, 0.2)',`Vから ${t} × 0.5 を引く`],'accent');
          arrow(svg,width/2,237,width/2,263,'value');
          box(svg,margin,270,inner,72,[`読む位置 (-1.2, ${n((0.2-t*0.5)*3)})`,'最後に繰り返し3を掛ける'],'value');
          arrow(svg,margin+25,390,width-margin-25,390,'warning');
          label(svg,width/2,417,'見える模様は右へ進む',{align:'middle',bold:true});
          return;
        }
        const t=[0,0.125,0.25,0.375,0.5,0.625,0.75][step]!;
        const sample=(0.4-t*0.5)*3;
        label(svg,width/2,25,`時刻 ${t}秒 / 読むV ${n(sample)}`,{align:'middle',bold:true});
        const left=50, graphWidth=width-75;
        for(let i=0;i<=4;i++) {
          const y=70+i*64;
          path(svg,`M ${left} ${y} H ${width-20}`,palette.neutral);
          label(svg,40,y,n(1.2-i*0.3),{align:'end',size:12});
        }
        let d='';
        for(let i=0;i<=160;i++) {
          const v=1.2-i/160*1.2;
          const h=0.5+0.4*Math.sin(Math.PI*2*(4*v+0.25*Math.sin(2*Math.PI*0.6)));
          d+=`${i===0?'M':'L'} ${left+h*graphWidth} ${70+i/160*256}`;
        }
        path(svg,d,palette.accent);
        const y=70+(1.2-sample)/1.2*256;
        arrow(svg,left,y,width-20,y,'warning');
        label(svg,width/2,366,'横は画像の高さ0〜1、縦はV位置',{align:'middle',size:12});
        label(svg,width/2,398,'赤い線が、今読む画像の行',{align:'middle',bold:true});
        label(svg,width/2,426,'Vが減ると、見える模様は前へ進む',{align:'middle',size:12});
      },
    });
  },
} satisfies VizModule;
