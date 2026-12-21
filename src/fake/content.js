/** @typedef {'ai' | 'sw'} Domain */
/** @type {Array<[string, string, Domain]>} [topic, slug, domain] */
export const TOPICS = [
  ['RAG 檢索增強生成', 'rag-pipeline', 'ai'],
  ['React 渲染機制', 'react-rendering', 'sw'],
  ['Embedding 與向量檢索', 'embeddings', 'ai'],
  ['JavaScript 事件迴圈', 'event-loop', 'sw'],
  ['LLM Agent 工具呼叫', 'agent-tool-use', 'ai'],
  ['TypeScript 型別推論', 'type-inference', 'sw'],
  ['Prompt Engineering', 'prompt-engineering', 'ai'],
  ['V8 垃圾回收', 'v8-gc', 'sw'],
  ['LoRA 微調實務', 'lora-finetuning', 'ai'],
  ['HTTP/3 與 QUIC', 'http3-quic', 'sw'],
  ['LLM 推論與 KV Cache', 'kv-cache', 'ai'],
  ['Node.js Stream', 'node-stream', 'sw'],
  ['向量資料庫選型', 'vector-db', 'ai'],
  ['Git 內部物件模型', 'git-objects', 'sw'],
  ['MCP 協定與工具整合', 'mcp-integration', 'ai'],
  ['PostgreSQL 索引', 'postgres-index', 'sw'],
  ['LLM 評測與 Guardrails', 'llm-evals', 'ai'],
  ['Kubernetes 排程器', 'k8s-scheduler', 'sw'],
  ['模型量化 INT8 / INT4', 'quantization', 'ai'],
  ['Redis 資料結構', 'redis-structures', 'sw'],
  ['Transformer 注意力機制', 'attention', 'ai'],
  ['瀏覽器渲染管線', 'render-pipeline', 'sw'],
  ['多模態模型應用', 'multimodal', 'ai'],
  ['Docker 映像分層', 'docker-layers', 'sw'],
  ['Semantic Cache 設計', 'semantic-cache', 'ai'],
  ['OAuth 2.0 流程', 'oauth2-flow', 'sw'],
  ['Function Calling 結構化輸出', 'structured-output', 'ai'],
  ['前端效能監控', 'web-vitals', 'sw'],
];
export const PREFIX = ['深入理解 ', '從零實作 ', '一次搞懂 ', '重新認識 ', '踩坑筆記：', '實戰：', '生產環境的 '];
/** @type {Record<Domain, string[]>} */
export const TAGS = {
  ai: ['ai', 'llm', 'rag', 'machine-learning', 'agents', 'embeddings', 'python', 'mlops'],
  sw: ['frontend', 'javascript', 'performance', 'architecture', 'backend', 'devops', 'typescript', 'web'],
};
export const COMMIT_MSGS = [
  'docs: update examples',
  'docs: fix typos',
  'docs: clarify wording',
  'docs: add benchmark notes',
  'chore: reformat',
  'docs: expand section',
  'docs: add eval results',
];

/** @type {Record<Domain, Array<[string, string]>>} [language, code] */
export const SNIPPETS = {
  ai: [
    [
      'python',
      `def retrieve(query: str, k: int = 5) -> list[Chunk]:\n    vec = embedder.encode(query, normalize=True)\n    hits = index.search(vec, top_k=k * 4)\n    # rerank 後只保留前 k 筆，降低 context 噪音\n    return reranker.rank(query, hits)[:k]`,
    ],
    [
      'python',
      `import numpy as np\n\ndef cosine(a: np.ndarray, b: np.ndarray) -> float:\n    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))`,
    ],
    [
      'python',
      `prompt = PromptTemplate(\n    system="你是技術文件助理，只根據提供的內容回答。",\n    user="""\n<context>\n{context}\n</context>\n問題：{question}\n""",\n)\nresp = llm.generate(prompt.render(context=ctx, question=q), temperature=0.2)`,
    ],
    [
      'ts',
      `for (let step = 0; step < MAX_STEPS; step++) {\n  const res = await model.chat({ messages, tools });\n  if (res.stopReason !== 'tool_use') return res.text;\n  for (const call of res.toolCalls) {\n    const output = await tools[call.name].run(call.input);\n    messages.push({ role: 'tool', id: call.id, content: output });\n  }\n}`,
    ],
    [
      'yaml',
      `base_model: ./models/base-7b\nadapter: lora\nlora:\n  r: 16\n  alpha: 32\n  dropout: 0.05\n  target_modules: [q_proj, v_proj]\ntraining:\n  epochs: 3\n  lr: 2.0e-4\n  batch_size: 8`,
    ],
    [
      'sql',
      `CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)\n  WITH (m = 16, ef_construction = 64);\n\nSELECT id, content\nFROM chunks\nORDER BY embedding <=> $1\nLIMIT 5;`,
    ],
    [
      'json',
      `{\n  "name": "search_docs",\n  "description": "Search internal docs by keyword",\n  "input_schema": {\n    "type": "object",\n    "properties": { "query": { "type": "string" } },\n    "required": ["query"]\n  }\n}`,
    ],
  ],
  sw: [
    [
      'ts',
      `export function debounce<T extends (...a: any[]) => void>(fn: T, ms = 200) {\n  let t: ReturnType<typeof setTimeout> | undefined;\n  return (...args: Parameters<T>) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n}`,
    ],
    [
      'js',
      `const queue = [];\nlet flushing = false;\n\nfunction schedule(job) {\n  queue.push(job);\n  if (!flushing) {\n    flushing = true;\n    queueMicrotask(flush);\n  }\n}`,
    ],
    [
      'sql',
      `EXPLAIN ANALYZE\nSELECT id, created_at\nFROM events\nWHERE user_id = $1\nORDER BY created_at DESC\nLIMIT 50;`,
    ],
    [
      'go',
      `func worker(ctx context.Context, jobs <-chan Job) error {\n\tfor {\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn ctx.Err()\n\t\tcase j := <-jobs:\n\t\t\tj.Run()\n\t\t}\n\t}\n}`,
    ],
    ['rust', `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {\n    if x.len() > y.len() { x } else { y }\n}`],
    [
      'yaml',
      `apiVersion: apps/v1\nkind: Deployment\nspec:\n  replicas: 3\n  template:\n    spec:\n      containers:\n        - name: api\n          resources:\n            limits: { cpu: "500m", memory: "256Mi" }`,
    ],
    [
      'tsx',
      `function useInterval(cb: () => void, ms: number) {\n  const saved = useRef(cb);\n  useEffect(() => { saved.current = cb; }, [cb]);\n  useEffect(() => {\n    const id = setInterval(() => saved.current(), ms);\n    return () => clearInterval(id);\n  }, [ms]);\n}`,
    ],
  ],
};

// Filler material other than code (callouts, tables, terminal, diff, checklist, flow, chart, log).
// The article content stays in Chinese so it blends with the chapter text.
/** @type {Record<Domain, Array<[string, string]>>} [kind, text] */
export const CALLOUTS = {
  ai: [
    ['NOTE', 'chunk 太小會切斷語意，太大則稀釋相關度；先從 512 tokens、overlap 64 開始調。'],
    ['TIP', '把 system prompt 中不變的部分放在最前面，可以吃到 prompt cache，首 token 延遲明顯下降。'],
    ['WARNING', '不要直接把檢索結果當成可信輸入，外部文件可能夾帶 prompt injection。'],
    ['IMPORTANT', '評測集要和訓練資料隔離，否則離線分數會嚴重高估。'],
    ['NOTE', 'temperature 調低只會讓輸出更穩定，不會讓答案更正確；正確性要靠檢索品質。'],
    ['TIP', '工具描述寫清楚「什麼時候不要呼叫」，比多加範例更能減少誤用。'],
    ['CAUTION', 'INT4 量化在長上下文任務的掉分比短任務明顯，上線前務必用真實流量回放驗證。'],
  ],
  sw: [
    ['NOTE', '以下數據在 8 vCPU / 16 GB 的機器上量測，僅供相對比較。'],
    ['TIP', '先用 profiler 找熱點再優化，直覺通常是錯的。'],
    ['WARNING', '這個設定在 production 會關閉 keep-alive，請確認上游負載平衡器的逾時設定。'],
    ['IMPORTANT', '升級前先確認相依套件的 peer dependency 範圍，否則 lockfile 會被整批改寫。'],
    ['NOTE', '這裡的行為在 v2 之後有變更，舊版本請參考 changelog。'],
    ['CAUTION', '在迴圈內 await 會讓請求串行化，大量資料時改用 Promise.all 並限制並行數。'],
  ],
};
export const OPTION_ROWS = {
  ai: [
    ['temperature', 'float', '0.7', '取樣溫度，越低輸出越穩定'],
    ['top_p', 'float', '0.9', 'nucleus sampling 門檻'],
    ['max_tokens', 'int', '1024', '單次輸出上限'],
    ['chunk_size', 'int', '512', '文件切塊大小（tokens）'],
    ['top_k', 'int', '5', '檢索回傳筆數'],
    ['rerank', 'bool', 'true', '是否啟用 cross-encoder 重排序'],
  ],
  sw: [
    ['timeout', 'number', '30000', '請求逾時（ms）'],
    ['retries', 'number', '3', '失敗重試次數'],
    ['cache', 'boolean', 'true', '啟用結果快取'],
    ['concurrency', 'number', '8', '最大並行數'],
    ['keepAlive', 'boolean', 'false', '是否重用連線'],
  ],
};
export const BENCH = {
  ai: {
    head: ['設定', 'p50 (ms)', 'p95 (ms)', 'tokens/s', 'recall@5'],
    rows: ['baseline (fp16)', '+ INT8 量化', '+ KV cache 重用', '+ batch=8', '+ rerank'],
  },
  sw: {
    head: ['設定', 'p50 (ms)', 'p95 (ms)', 'req/s', '記憶體 (MB)'],
    rows: ['baseline', '+ 連線池', '+ 快取', '+ 批次寫入', '+ gzip'],
  },
};
export const TERMINALS = {
  ai: [
    '$ python eval.py --dataset qa-v3 --k 5',
    'loading index ... 18,432 chunks',
    'running 500 queries  ━━━━━━━━━━━━━━━━━━━━ 100%',
    'recall@5       0.873',
    'faithfulness   0.912',
    'avg latency    412 ms',
  ],
  sw: [
    '$ npm run bench',
    '> bench',
    '> node --expose-gc bench/run.mjs',
    'parse x 18,204 ops/sec ±0.84% (92 runs sampled)',
    'serialize x 9,876 ops/sec ±1.12% (90 runs sampled)',
    'Fastest is parse',
  ],
};
export const DIFFS = {
  ai: [
    '  system: |',
    '-   你是一個樂於助人的助理。',
    '+   你是技術文件助理，只根據 <context> 內容回答；',
    '+   找不到答案時回覆「文件中沒有相關資訊」。',
    '  temperature: 0.2',
  ],
  sw: ['  server:', '-   timeout: 5000', '+   timeout: 30000', '+   keepAlive: true', '    port: 8080'],
};
export const CHECKLISTS = {
  ai: [
    '建立評測集（至少 200 題）',
    '比較 3 種 chunk 策略',
    '加入 rerank 並量測延遲',
    '設定 guardrails 與拒答規則',
    '上線前流量回放',
  ],
  sw: ['補齊單元測試', '加上 tracing span', '壓測 p95 < 200ms', '撰寫 migration 腳本', '更新 runbook'],
};
export const FLOWS = {
  ai: ['Query', 'Embedding', 'Vector Search', 'Rerank', 'LLM', 'Answer'],
  sw: ['Client', 'Gateway', 'Service', 'Cache', 'DB'],
};
export const LOGS = {
  ai: [
    '[info] tokenizer loaded (vocab=32000)',
    '[info] kv-cache blocks: 2048 x 16',
    '[warn] context truncated: 9120 > 8192 tokens',
    '[info] step=120 loss=1.284 lr=1.9e-4',
    '[info] step=240 loss=1.102 lr=1.7e-4',
    '[info] checkpoint saved: ./out/adapter-240',
  ],
  sw: [
    '[info] server listening on :8080',
    '[info] pool size=20 idle=4',
    '[warn] slow query 812ms: SELECT * FROM events ...',
    '[info] cache hit ratio 0.93',
    '[info] GC pause 3.1ms',
    '[info] shutdown complete',
  ],
};
export const SUBHEADS = ['範例', '設定說明', '效能比較', '注意事項', '實測結果', '架構概覽', '常見問題', 'Checklist'];
export const SECTION_NAMES = ['背景', '原理', '實作', '分析', '小結'];

// Code view (Esc): a complete TypeScript file with no novel text in it
export const BOSS_SOURCE = `import { EventEmitter } from 'node:events';

export interface CacheOptions {
  max: number;
  ttl?: number;
  onEvict?: (key: string) => void;
}

interface Entry<V> {
  value: V;
  expires: number;
}

/**
 * Least-recently-used cache backed by Map insertion order.
 * Map keeps keys in insertion order, so re-inserting on read
 * moves an entry to the "most recent" end in O(1).
 */
export class LRUCache<V> extends EventEmitter {
  private readonly store = new Map<string, Entry<V>>();

  constructor(private readonly opts: CacheOptions) {
    super();
    if (opts.max <= 0) throw new RangeError('max must be > 0');
  }

  get size(): number {
    return this.store.size;
  }

  get(key: string): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expires && entry.expires < Date.now()) {
      this.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: string, value: V): this {
    if (this.store.has(key)) this.store.delete(key);
    const expires = this.opts.ttl ? Date.now() + this.opts.ttl : 0;
    this.store.set(key, { value, expires });
    while (this.store.size > this.opts.max) {
      const oldest = this.store.keys().next().value;
      if (oldest === undefined) break;
      this.delete(oldest);
    }
    return this;
  }

  delete(key: string): boolean {
    const ok = this.store.delete(key);
    if (ok) {
      this.opts.onEvict?.(key);
      this.emit('evict', key);
    }
    return ok;
  }

  clear(): void {
    for (const key of [...this.store.keys()]) this.delete(key);
  }
}
`;
