const layerContainer = document.getElementById('layerContainer');
const layer1 = document.getElementById('layer1');
const layer2 = document.getElementById('layer2');
const moveButtons = document.getElementById('moveButtons');
const checkButton = document.getElementById('checkButton');
const messageEl = document.getElementById('message');

// --- 設定値 ---
const GRID_CELLS = 6; // 6x6グリッド
const GRID_SIZE_PX = 300; // gameAreaのサイズ
const MOVE_AMOUNT = GRID_SIZE_PX / GRID_CELLS; // 1マス分の移動量 (50px)

// --- 状態管理 ---
let layerPositions = {
    // 座標はマス目単位で管理
    layer1: { x: 0, y: 0 }, 
    layer2: { x: 0, y: 0 }
};

let currentLayer = 'layer1';

// --- 初期化 ---

function init() {
    // 初期状態でレイヤー1を選択
    document.querySelector('input[value="layer1"]').checked = true;
    updateMessage('レイヤー1 (青) を動かしてパズルを解いてください。');
    // 初期配置をDOMに反映
    updateLayerDOM(layer1, layerPositions.layer1);
    updateLayerDOM(layer2, layerPositions.layer2);
}

// --- DOM操作 ---

// 座標データをCSSのtransformプロパティに変換して反映
function updateLayerDOM(element, pos) {
    element.style.transform = `translate(${pos.x * MOVE_AMOUNT}px, ${pos.y * MOVE_AMOUNT}px)`;
}

function updateMessage(text, isError = false) {
    messageEl.textContent = text;
    messageEl.style.color = isError ? 'red' : 'green';
}

// --- イベントハンドラ ---

// レイヤー選択
document.querySelectorAll('input[name="activeLayer"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentLayer = e.target.value;
        updateMessage(`レイヤー ${currentLayer.slice(-1)} (${currentLayer === 'layer1' ? '青' : '赤'}) を選択しました。`);
    });
});

// 移動ボタン
moveButtons.addEventListener('click', (e) => {
    const dir = e.target.dataset.dir;
    if (!dir) return;

    const layerId = currentLayer;
    const pos = layerPositions[layerId];
    const layerEl = document.getElementById(layerId);

    // 一旦メッセージをクリア
    messageEl.textContent = ''; 

    let newX = pos.x;
    let newY = pos.y;

    // 座標を更新
    switch (dir) {
        case 'up': newY -= 1; break;
        case 'down': newY += 1; break;
        case 'left': newX -= 1; break;
        case 'right': newX += 1; break;
    }

    // 範囲チェック (ここでは、はみ出しを許容しないシンプルなチェック)
    const MAX_MOVE = GRID_CELLS - 1; // 0から5マスまで移動可能
    if (newX < -MAX_MOVE || newX > MAX_MOVE || newY < -MAX_MOVE || newY > MAX_MOVE) {
        updateMessage('これ以上動かせません。', true);
        return; 
    }

    // 状態を確定し、DOMを更新
    pos.x = newX;
    pos.y = newY;
    updateLayerDOM(layerEl, pos);
});


// --- 勝利判定（簡易版） ---
// 本来は最終シルエットを比較するが、今回は正解座標との一致で判定

checkButton.addEventListener('click', () => {
    // --- STAGE 1 の正解座標 (初期ターゲットのシルエットになる配置) ---
    // レイヤー1 (青いT字型): 右に1マス、上に1マス
    const target1 = { x: 1, y: -1 }; 
    // レイヤー2 (赤いI字型): 左に2マス、上に1マス
    const target2 = { x: -2, y: -1 }; 

    const p1 = layerPositions.layer1;
    const p2 = layerPositions.layer2;

    const isLayer1Correct = p1.x === target1.x && p1.y === target1.y;
    const isLayer2Correct = p2.x === target2.x && p2.y === target2.y;

    if (isLayer1Correct && isLayer2Correct) {
        updateMessage('✨ パズルクリア！お見事です！ ✨');
        checkButton.disabled = true;
        moveButtons.removeEventListener('click', null);
    } else {
        updateMessage('影の形が違います。配置を調整してください。', true);
    }
});

init();
