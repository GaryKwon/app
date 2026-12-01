# 저장소 및 공급망 재검증

2026-11-30 (미국 태평양 시간). 두 참고 문서, 마스터 명세, 지정 디자인 참고자료, 선행 조사 및 직접 의존성을 대조했다. 아래 GitHub 리비전은 기본 브랜치 당시 커밋, Hugging Face 리비전은 Hub API의 SHA다. 라이선스가 비어 있으면 재배포 근거로 사용하지 않았다. 런타임에 포함한 라이브러리와 디자인별 적용 결정은 [오픈소스 목록](../THIRD_PARTY_NOTICES.md)과 [기술별 검토](REPOSITORY_RESEARCH.md)에 기록했다.

GitHub 주소 101개(리디렉션 통합 후 저장소 100곳), Hugging Face 명시 ID 80곳, 검색 후보 9개, npm 잠금 항목 249개. npm 배포 적합성 해시 일치 249개. 전체 JSON에는 출처, 라이선스 파일, 관측 시각 및 인증 제한을 담았다. [검증 원자료](evidence/repository-reaudit.json)

| 공식 저장소 | 리비전 | 메타데이터 라이선스 | 출처 |
|---|---|---|---|
| [obra/superpowers](https://github.com/obra/superpowers) | 22f0b463e7a5 | MIT | G, M, supplemental |
| [mattpocock/skills](https://github.com/mattpocock/skills) | adadb05629fd | MIT | G, M, supplemental |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | ebd8654c2c62 | MIT | G, M, supplemental |
| [cursor/plugins](https://github.com/cursor/plugins) | b932e5ca192a | 미표시 | G |
| [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | d8b9253d14f9 | MIT | G |
| [stablyai/orca](https://github.com/stablyai/orca) | ba9d127cfc80 | MIT | G |
| [mdiri-ai/SoduWork](https://github.com/mdiri-ai/SoduWork) | 5e0f9cad9d2e | MIT | G |
| [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) | 34f519533bc1 | Apache-2.0 | G |
| [openclaw/openclaw](https://github.com/openclaw/openclaw) | 60c12b831af1 | MIT | G |
| [Ebony-Vinyl/dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model) | 2a4581aa039a | NOASSERTION | G |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | 39e9ba2941c6 | Apache-2.0 | G, M, supplemental |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | 795eec47fd37 | MIT | G, M, supplemental |
| [nexu-io/html-anything](https://github.com/nexu-io/html-anything) | 895ce6ba5362 | Apache-2.0 | G, M |
| [toeverything/AFFiNE](https://github.com/toeverything/AFFiNE) | 6ba9044458fb | NOASSERTION | G, M, supplemental |
| [shinyobjectz/raea](https://github.com/shinyobjectz/raea) | c81b4e8c23d2 | NOASSERTION | G |
| [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) | f78adcdaf6ec | AGPL-3.0 | G |
| [zhouxiaoka/autoclip](https://github.com/zhouxiaoka/autoclip) | 69eee129380b | MIT | G |
| [Minireel/HGhub](https://github.com/Minireel/HGhub) | 9a2585edd21e | NOASSERTION | G |
| [nginx/nginx](https://github.com/nginx/nginx) | e76b6746c92d | BSD-2-Clause | G |
| [firecrawl/firecrawl](https://github.com/firecrawl/firecrawl) | 1c3cd56a2b77 | AGPL-3.0 | G |
| [xerj-org/xerj](https://github.com/xerj-org/xerj) | 95751de91663 | Apache-2.0 | G |
| [Tracer-Cloud/opensre](https://github.com/Tracer-Cloud/opensre) | 804081b3dd58 | Apache-2.0 | G, M, supplemental |
| [public-apis/public-apis](https://github.com/public-apis/public-apis) | 471427e76857 | MIT | G, M, supplemental |
| [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | 28fc8d4f40f8 | MIT | G |
| [anefzaoui/misterdownloadmanager](https://github.com/anefzaoui/misterdownloadmanager) | 051b41e6cca2 | GPL-3.0 | G |
| [XiaoYouChR/Ghost-Downloader-3](https://github.com/XiaoYouChR/Ghost-Downloader-3) | e7455ef32655 | GPL-3.0 | G |
| [jingyaogong/minimind](https://github.com/jingyaogong/minimind) | 96de8920ad12 | Apache-2.0 | G |
| [openvinotoolkit/openvino](https://github.com/openvinotoolkit/openvino) | d5dc28716a63 | Apache-2.0 | G |
| [alesha-pro/llm.asm](https://github.com/alesha-pro/llm.asm) | 564d93128f29 | MIT | G |
| [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | 08e7a233aef6 | MIT | G, M, supplemental |
| [BaaRai/ARTEX](https://github.com/BaaRai/ARTEX) | 16d3a3f59d39 | AGPL-3.0 | G |
| [morluto/rea](https://github.com/morluto/rea) | f9053a26ec6f | MIT | G |
| [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) | 1cc3cd4f618c | Apache-2.0 | G |
| [storytold/craft-anything](https://github.com/storytold/craft-anything) | d65920460f8d | Apache-2.0 | G |
| [mjmirza/app-store-compliance](https://github.com/mjmirza/app-store-compliance) | ea03f4bf8e21 | NOASSERTION | G |
| [codecrafters-io/build-your-own-x](https://github.com/codecrafters-io/build-your-own-x) | 94e4be410245 | 미표시 | G, M, supplemental |
| [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | ae9bbd7b02d9 | NOASSERTION | G, M, supplemental |
| [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | bc98e517ddca | CC0-1.0 | G, M, supplemental |
| [freeCodeCamp/freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | eac0bb82d964 | BSD-3-Clause | G |
| [EbookFoundation/free-programming-books](https://github.com/EbookFoundation/free-programming-books) | 6080ce86ad19 | CC-BY-4.0 | G |
| [nilbuild/developer-roadmap](https://github.com/nilbuild/developer-roadmap) | 0ba56de3e775 | NOASSERTION | G |
| [jwasham/coding-interview-university](https://github.com/jwasham/coding-interview-university) | 2399df2f688b | CC-BY-SA-4.0 | G |
| [vercel/next.js](https://github.com/vercel/next.js) | 67656e1ac04c | MIT | M |
| [supabase/supabase](https://github.com/supabase/supabase) | a098c3be322b | Apache-2.0 | M |
| [supabase/ssr](https://github.com/supabase/ssr) | 5064794a5c96 | MIT | M |
| [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) | f95406ebb8d9 | MIT | M |
| [radix-ui/primitives](https://github.com/radix-ui/primitives) | eb3a2b709129 | MIT | M |
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | c1ead5c92572 | MIT | M |
| [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | a05d1700c9aa | NOASSERTION | M, lucide-static |
| [motiondivision/motion](https://github.com/motiondivision/motion) | 6390e6d2ddde | MIT | M |
| [pixijs/pixijs](https://github.com/pixijs/pixijs) | 5e6694b9b23b | MIT | M |
| [konvajs/konva](https://github.com/konvajs/konva) | 05cff9c2ab0e | NOASSERTION | M |
| [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) | ccaf3d583903 | MIT | M |
| [Leaflet/Leaflet](https://github.com/Leaflet/Leaflet) | 2ffcca678c46 | BSD-2-Clause | M, leaflet |
| [PaulLeCam/react-leaflet](https://github.com/PaulLeCam/react-leaflet) | 374882f6b73b | NOASSERTION | M |
| [drolbr/Overpass-API](https://github.com/drolbr/Overpass-API) | a0db4f392f74 | AGPL-3.0 | M |
| [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js) | 5ba11ddc1758 | NOASSERTION | M |
| [react-hook-form/react-hook-form](https://github.com/react-hook-form/react-hook-form) | 170a9e75bd4d | MIT | M |
| [colinhacks/zod](https://github.com/colinhacks/zod) | d40c32991043 | MIT | M |
| [TanStack/query](https://github.com/TanStack/query) | e7916a9e2eb6 | MIT | M |
| [date-fns/date-fns](https://github.com/date-fns/date-fns) | a9739fb3e538 | 미표시 | M |
| [formatjs/formatjs](https://github.com/formatjs/formatjs) | 3019b3a39cdd | 미표시 | M |
| [fullcalendar/fullcalendar](https://github.com/fullcalendar/fullcalendar) | 4c1aa07702f7 | MIT | M |
| [recharts/recharts](https://github.com/recharts/recharts) | f5b432f996e3 | MIT | M |
| [Donaldcwl/browser-image-compression](https://github.com/Donaldcwl/browser-image-compression) | d933bc8e483a | MIT | M |
| [lovell/sharp](https://github.com/lovell/sharp) | 7fc8ce09e7ec | Apache-2.0 | M, sharp |
| [transloadit/uppy](https://github.com/transloadit/uppy) | accc134805b8 | MIT | M |
| [dimsemenov/PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe) | cd41cb587a46 | MIT | M |
| [naptha/tesseract.js](https://github.com/naptha/tesseract.js) | a1ca80d9e31c | Apache-2.0 | M |
| [microsoft/playwright](https://github.com/microsoft/playwright) | 84c4929193d4 | Apache-2.0 | M, playwright |
| [vitest-dev/vitest](https://github.com/vitest-dev/vitest) | 1f950e463a3c | MIT | M |
| [testing-library/react-testing-library](https://github.com/testing-library/react-testing-library) | 20ce75f2907c | MIT | M |
| [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 32d9bd503128 | MPL-2.0 | M, supplemental |
| [theory/pgtap](https://github.com/theory/pgtap) | 21ceed193bf3 | 미표시 | M |
| [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks) | 5f6ec56cfa6f | MIT | M |
| [ossf/scorecard](https://github.com/ossf/scorecard) | 4c4827147222 | Apache-2.0 | M |
| [google/osv-scanner](https://github.com/google/osv-scanner) | 788080c04e5f | Apache-2.0 | M |
| [serwist/serwist](https://github.com/serwist/serwist) | e38875b7ebf0 | MIT | M |
| [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | 2f9be3206855 | MIT | A, supplemental |
| [nutlope/hallmark](https://github.com/nutlope/hallmark) | 04977e15f3df | MIT | A, supplemental |
| [jwliles/better-typography](https://github.com/jwliles/better-typography) | a11d7578acaa | MIT | A, supplemental |
| [maxbogo/awesome-ai-tools-for-ui](https://github.com/maxbogo/awesome-ai-tools-for-ui) | c16e509e4c08 | 미표시 | A, supplemental |
| [dominikmartn/hue](https://github.com/dominikmartn/hue) | 6bdb93791661 | MIT | A (Hue website), supplemental |
| [dequelabs/axe-core-npm](https://github.com/dequelabs/axe-core-npm) | ff3a772dac49 | MPL-2.0 | @axe-core/playwright |
| [electric-sql/pglite](https://github.com/electric-sql/pglite) | c6f5a897dec4 | Apache-2.0 | @electric-sql/pglite |
| [fastify/fastify-cookie](https://github.com/fastify/fastify-cookie) | 388b0d4e37a4 | MIT | @fastify/cookie |
| [fastify/fastify-rate-limit](https://github.com/fastify/fastify-rate-limit) | a84e6f54af8a | MIT | @fastify/rate-limit |
| [fastify/fastify-static](https://github.com/fastify/fastify-static) | c1e0541c3c12 | MIT | @fastify/static |
| [DefinitelyTyped/DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) | 9b06ed7f0e73 | NOASSERTION | @types/pg |
| [evanw/esbuild](https://github.com/evanw/esbuild) | f6058f8364fe | MIT | esbuild |
| [eslint/eslint](https://github.com/eslint/eslint) | 438aa9fd57d5 | MIT | eslint |
| [fastify/fastify](https://github.com/fastify/fastify) | a319fa2dfcfa | MIT | fastify |
| [panva/openid-client](https://github.com/panva/openid-client) | 7b4cefd10a17 | MIT | openid-client |
| [brianc/node-postgres](https://github.com/brianc/node-postgres) | 2a5850fb0db1 | MIT | pg |
| [microsoft/TypeScript](https://github.com/microsoft/TypeScript) | c4c1873e1fcf | Apache-2.0 | typescript |
| [typescript-eslint/typescript-eslint](https://github.com/typescript-eslint/typescript-eslint) | 904973196321 | MIT | typescript-eslint |
| [Ilyassokhlal/companion-pet-health-tracker](https://github.com/Ilyassokhlal/companion-pet-health-tracker) | 7b0ca6a1078e | NOASSERTION | supplemental |
| [Anghios/robipet](https://github.com/Anghios/robipet) | 64b7a9b378d4 | NOASSERTION | supplemental |
| [nexu-io/openmotion](https://github.com/nexu-io/openmotion) | 895ce6ba5362 | Apache-2.0 | supplemental |
| [vercel/vercel](https://github.com/vercel/vercel) | 155eacfa1684 | Apache-2.0 | Vercel tooling |
| [vercel/vercel-plugin](https://github.com/vercel/vercel-plugin) | 9798b09e4e00 | NOASSERTION | Vercel tooling |
| [enzostvs/deepsite](https://huggingface.co/spaces/enzostvs/deepsite) | d4c8bedc2901 | mit | H, M |
| [ccore/CCORE-Web-Designs](https://huggingface.co/datasets/ccore/CCORE-Web-Designs) | e01ee3e294cc | 미표시 | H, M |
| [ccore/ThreeJS-3D-Scenes-v2](https://huggingface.co/datasets/ccore/ThreeJS-3D-Scenes-v2) | 370b2cf95727 | mit | H, M |
| [liumindmind/Fable-Kawaii-3D-ThreeJS](https://huggingface.co/datasets/liumindmind/Fable-Kawaii-3D-ThreeJS) | c987ec7c917c | mit | H, M |
| [fka/prompts.chat](https://huggingface.co/datasets/fka/prompts.chat) | bac07e1fb14e | cc0-1.0 | H |
| [cfahlgren1/slack-moji](https://huggingface.co/spaces/cfahlgren1/slack-moji) | 4ca3812389e6 | cc-by-nc-4.0 | H |
| [black-forest-labs/FLUX.1-dev](https://huggingface.co/black-forest-labs/FLUX.1-dev) | 45d95c497444 | other | H |
| [MiniMaxAI/MiniMax-H3-Image](https://huggingface.co/MiniMaxAI/MiniMax-H3-Image) | 8ced60068623 | other | H |
| [facebook/sam3](https://huggingface.co/facebook/sam3) | 3c879f39826c | other | H, M |
| [facebook/sam-3d-body-dinov3](https://huggingface.co/facebook/sam-3d-body-dinov3) | 11aaa346c720 | other | H |
| [apple/DepthPro2](https://huggingface.co/apple/DepthPro2) | b1c7c989d82f | other | H |
| [apple/FastFrames-L](https://huggingface.co/apple/FastFrames-L) | d18ec5f054bb | apple-amlr | H |
| [nvidia/Nemotron-Labs-Image-30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Image-30B-A3B) | 7c7f45c037d1 | other | H |
| [kandinskylab/Kandinsky-ImageSR-2.0](https://huggingface.co/kandinskylab/Kandinsky-ImageSR-2.0) | 8c24b59ae1c5 | mit | H |
| [inclusionAI/Ming-Image-0.2-Design](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design) | 3538f4c311cf | mit | H |
| [llamaindex/OCRia-nano-1](https://huggingface.co/llamaindex/OCRia-nano-1) | e11dd1bc9fd3 | other | H, M |
| [selfit-camera/Omni-Image-Editor](https://huggingface.co/spaces/selfit-camera/Omni-Image-Editor) | ea32ab0bd267 | mit | H |
| [MiniMaxAI/minimax-h3-image](https://huggingface.co/spaces/MiniMaxAI/minimax-h3-image) | 7a9f4b920631 | 미표시 | H |
| [waitinghere/Krea2T-Revamped](https://huggingface.co/spaces/waitinghere/Krea2T-Revamped) | a83be449ad27 | other | H |
| [xyzanonimous5/Qwen-Image-2.1-Studio](https://huggingface.co/spaces/xyzanonimous5/Qwen-Image-2.1-Studio) | 2f7e9ca48ef8 | 미표시 | H |
| [thejagstudio/Text-To-Pixel-Art](https://huggingface.co/spaces/thejagstudio/Text-To-Pixel-Art) | 401 | 미표시 | H, M |
| [jbilcke-hf/ai-comic-factory](https://huggingface.co/spaces/jbilcke-hf/ai-comic-factory) | c5dc3c7dafeb | 미표시 | H |
| [Kwai-Kolors/Kolors-Virtual-Try-On](https://huggingface.co/spaces/Kwai-Kolors/Kolors-Virtual-Try-On) | 595896743e28 | apache-2.0 | H |
| [Angais/pixel-art-atlas-1.4m](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m) | bf78f8c8cbaf | cc0-1.0 | H, M |
| [microsoft/TRELLIS.2](https://huggingface.co/spaces/microsoft/TRELLIS.2) | ebf60b20fc5a | mit | H, M |
| [codepawl/cmu-mocap-glb](https://huggingface.co/datasets/codepawl/cmu-mocap-glb) | acfbd6e18d3f | other | H |
| [bones-studio/seed](https://huggingface.co/datasets/bones-studio/seed) | 2f59b2077b9d | other | H |
| [nvidia/USDCraft-10K](https://huggingface.co/datasets/nvidia/USDCraft-10K) | d4abf76754be | apache-2.0 | H |
| [nvidia/simready-assets](https://huggingface.co/datasets/nvidia/simready-assets) | 99bb6c7c1247 | cc-by-4.0 | H |
| [nvidia/PhysicalAI-Autonomous-Vehicles](https://huggingface.co/datasets/nvidia/PhysicalAI-Autonomous-Vehicles) | 14ed7a77897e | other | H |
| [nvidia/PhysicalAI-Human-1M-100K](https://huggingface.co/datasets/nvidia/PhysicalAI-Human-1M-100K) | 7e312e654818 | cc-by-4.0 | H |
| [xlangai/RoboWild](https://huggingface.co/datasets/xlangai/RoboWild) | 40a24c8f22fe | apache-2.0 | H |
| [yurun-chen/EgoUseBench](https://huggingface.co/datasets/yurun-chen/EgoUseBench) | 8833c9a9867b | other | H |
| [Lightricks/LTX-2.5](https://huggingface.co/Lightricks/LTX-2.5) | 69ecadd49325 | other | H |
| [sand-ai/MAGI-2-preview](https://huggingface.co/sand-ai/MAGI-2-preview) | 2dea51b64db4 | apache-2.0 | H |
| [inworld/voice-isolator](https://huggingface.co/inworld/voice-isolator) | 9b0285b3fe84 | apache-2.0 | H |
| [JCisHERE/wan2-2-i2v-v3](https://huggingface.co/spaces/JCisHERE/wan2-2-i2v-v3) | c3d3fe5a26a9 | 미표시 | H |
| [mrfakename/voice-isolator](https://huggingface.co/spaces/mrfakename/voice-isolator) | 926bd967ba16 | apache-2.0 | H |
| [datapointai/multilingual-tts-ad-human-preferences-270k](https://huggingface.co/datasets/datapointai/multilingual-tts-ad-human-preferences-270k) | 62bf9e22188b | cc-by-4.0 | H |
| [JaimeMaLangue/JML-fon-speech-v1](https://huggingface.co/datasets/JaimeMaLangue/JML-fon-speech-v1) | d713b13c06a2 | cc-by-sa-4.0 | H |
| [Digitaluz/uzbek-language-corpus](https://huggingface.co/datasets/Digitaluz/uzbek-language-corpus) | 69767c13e8b2 | odc-by | H |
| [Qwen/Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) | 37561816e66b | apache-2.0 | H |
| [deepseek-ai/DeepSeek-R1](https://huggingface.co/deepseek-ai/DeepSeek-R1) | 56d4cbbb4d29 | mit | H |
| [moonshotai/Kimi-K3](https://huggingface.co/moonshotai/Kimi-K3) | c7945ea0e737 | other | H |
| [thinkingmachines/Inkling-2-Mini](https://huggingface.co/thinkingmachines/Inkling-2-Mini) | c9d028302cd0 | apache-2.0 | H |
| [unsloth/Inkling-2-Mini-GGUF](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF) | 8078d149286e | apache-2.0 | H |
| [AtomicChat/Inkling-2-Mini-Uncensored-GGUF](https://huggingface.co/AtomicChat/Inkling-2-Mini-Uncensored-GGUF) | 08c8d66f208f | apache-2.0 | H |
| [strata-engine/Inkling-2-Mini-Strata](https://huggingface.co/strata-engine/Inkling-2-Mini-Strata) | 5623ceb47d7a | apache-2.0 | H |
| [ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF](https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF) | f0da1097633d | apache-2.0 | H |
| [harness-hub/Qwen3.8-27B-pi-adapted](https://huggingface.co/harness-hub/Qwen3.8-27B-pi-adapted) | e2cfb6e6300c | apache-2.0 | H |
| [nari-labs/Qwen3.8-27B-NariQ-GGUF](https://huggingface.co/nari-labs/Qwen3.8-27B-NariQ-GGUF) | f886dfa75811 | apache-2.0 | H |
| [tencent/Hy4-flash](https://huggingface.co/tencent/Hy4-flash) | 1e3e4005da28 | other | H |
| [higurashi-ai/Haru-4B](https://huggingface.co/higurashi-ai/Haru-4B) | 8d6e83bcd370 | apache-2.0 | H |
| [sensenova/SenseNova-Loop-9B](https://huggingface.co/sensenova/SenseNova-Loop-9B) | 3cc220e9c14b | apache-2.0 | H |
| [inclusionAI/Ling-3.2-air](https://huggingface.co/inclusionAI/Ling-3.2-air) | ff099487f6f5 | mit | H |
| [baidu/ERNIE-5.5-Flash-Preview](https://huggingface.co/baidu/ERNIE-5.5-Flash-Preview) | ace1100dcde7 | apache-2.0 | H |
| [SulphurAI/Sulphur-3](https://huggingface.co/SulphurAI/Sulphur-3) | 988224b99137 | other | H |
| [prism-ml/Ternary-Bonsai-2.5-27B-GGUF](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF) | 28a7093cc25b | apache-2.0 | H |
| [inclusionAI/LingSante-3.1-flash](https://huggingface.co/inclusionAI/LingSante-3.1-flash) | 9d92993a197c | mit | H |
| [KRAFTON/Raon-1-mini](https://huggingface.co/KRAFTON/Raon-1-mini) | 0e4f53b9a81d | apache-2.0 | H |
| [Aleph-Alpha/Kolibri-1.1](https://huggingface.co/Aleph-Alpha/Kolibri-1.1) | bfc33150d363 | apache-2.0 | H |
| [ai-sage/GigaChat4-708B-A41B](https://huggingface.co/ai-sage/GigaChat4-708B-A41B) | 57f5a39960c1 | mit | H |
| [ai-sage/GigaChat4-37B-A4B](https://huggingface.co/ai-sage/GigaChat4-37B-A4B) | f39b9385f2cf | other | H |
| [deepseek-ai/DeepSeek-V4.1-Flash-1017](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017) | 08c8657f0229 | mit | H |
| [hugging-apps/Clairic](https://huggingface.co/spaces/hugging-apps/Clairic) | e3d4a23957d6 | 미표시 | H, M |
| [HuggingFaceSwarms/scaling-swarms](https://huggingface.co/spaces/HuggingFaceSwarms/scaling-swarms) | d118a679f1cd | 미표시 | H |
| [Lakonik/pi-H3](https://huggingface.co/spaces/Lakonik/pi-H3) | c8569fd3f0a2 | other | H |
| [dlouapre/looped-transformers](https://huggingface.co/spaces/dlouapre/looped-transformers) | f30bca78e366 | 미표시 | H |
| [huggingface/moe-blogpost](https://huggingface.co/spaces/huggingface/moe-blogpost) | ef70726e6f8b | 미표시 | H |
| [Vyber07/cyber-security](https://huggingface.co/datasets/Vyber07/cyber-security) | bc7a780571cb | apache-2.0 | H |
| [Jackrong/DeepSeek-V4.1-Flash-Nemotron-Competitive-Coding-Distill](https://huggingface.co/datasets/Jackrong/DeepSeek-V4.1-Flash-Nemotron-Competitive-Coding-Distill) | 3b7e0189bd96 | ['cc-by-sa-4.0', 'apache-2.0'] | H |
| [MoreThought/Fable-5.1-Max-Reasoning-Filtered-10000x](https://huggingface.co/datasets/MoreThought/Fable-5.1-Max-Reasoning-Filtered-10000x) | 4904ca0c0904 | apache-2.0 | H |
| [HuggingFaceFW/fineweb](https://huggingface.co/datasets/HuggingFaceFW/fineweb) | 9bb295ddab0e | odc-by | H |
| [alphaXiv/AgentAlphaXiv](https://huggingface.co/datasets/alphaXiv/AgentAlphaXiv) | cc892aab131b | cc-by-4.0 | H |
| [google/physical-engineerings-last-exam](https://huggingface.co/datasets/google/physical-engineerings-last-exam) | 9ca4de831267 | cc-by-4.0 | H |
| [inclusionAI/LingSante-MedGuard](https://huggingface.co/datasets/inclusionAI/LingSante-MedGuard) | 2a27833f62b6 | 미표시 | H |
| [open-llm-leaderboard/open_llm_leaderboard](https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard) | 0ca4edb66d48 | apache-2.0 | H |
| [joelniklaus/harness-leaderboard](https://huggingface.co/spaces/joelniklaus/harness-leaderboard) | 3eca6ef10de6 | apache-2.0 | H |
| [agent-memory-leaderboard/leaderboard](https://huggingface.co/spaces/agent-memory-leaderboard/leaderboard) | 4564ba39def0 | 미표시 | H |
| [timm/oxford-iiit-pet](https://huggingface.co/datasets/timm/oxford-iiit-pet) | 089695c834a7 | cc-by-sa-4.0 | supplemental |

G는 GitHub 참고 MD, H는 Hugging Face 참고 MD, M은 마스터 명세, A는 디자인 지시를 가리킨다.

## 정확한 ID가 지정되지 않은 검색 후보

공식 Hub 검색 결과를 기록했다. 이름만 일치하는 후보, 실행형 Space 및 가중치는 앱에 포함하지 않았다.

- [FLUX.3 Image Klein Comfy](https://huggingface.co/api/models?search=Klein&limit=8&author=black-forest-labs) — black-forest-labs/flux-3-image-klein-comfy, black-forest-labs/flux-3-image-klein, black-forest-labs/FLUX.2-klein-base-9b-fp8
- [GigaSpeech 3](https://huggingface.co/api/datasets?search=GigaSpeech&limit=8&author=speechcolab) — speechcolab/gigaspeech3, speechcolab/gigaspeech2, speechcolab/GigaSpeechBench
- [BRIA RMBG 3.0](https://huggingface.co/api/spaces?search=RMBG&limit=8) — briaai/BRIA-RMBG-3.0, kaitoKID11218/rm_bg, briaai/BRIA-RMBG-1.4
- [Kandinsky ImageSR 2.0 Space](https://huggingface.co/api/spaces?search=Kandinsky&limit=8) — kandinskylab/Kandinsky-ImageSR-2.0-Demo, kandinskylab/Kandinsky-6.0-VSR-Demo, hugging-apps/kandinsky-imagesr-2-prune-0
- [BFS Best Face Swap](https://huggingface.co/api/spaces?search=BFS&limit=8) — hugging-apps/bfs-best-face-swap, Daya7624/BFSI_Large_v2_Adam_8Bit, bfsmith/SI649
- [Qwen 2.1 Turbo & Fast MOSS](https://huggingface.co/api/spaces?search=MOSS&limit=8) — amisima/Qwen-2.1-Turbo-Qwen-Face-Swap-MOSS-Image-Edit-Outpaint-Qwen-Detail-Enhancer, hugging-apps/juggernaut-moss-turbo, hide1/MOSS-Image-Character-Catalog
- [PyBot](https://huggingface.co/api/spaces?search=PyBot&limit=8) — HuggingFaceSwarms/PyBot, HuggingFaceSwarms/pybot-msgboard, lokeshwarans/pybot
- [From Language Models to Agent Swarms](https://huggingface.co/api/spaces?search=Agent+Swarms&limit=8) — 검색 결과 없음
- [LTX 2.3 10Eros](https://huggingface.co/api/spaces?search=10Eros&limit=8) — rdata92/LTX-2.3-10Eros, Quantumbraid/LTX-2.3-10Eros_I2V, Karaikalv/LTX-2.3-10Eros_I2V
