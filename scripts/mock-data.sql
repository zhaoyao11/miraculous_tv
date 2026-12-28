-- Mock 测试数据
-- 所有用户密码均为 123456

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE videos;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ==================== users ====================
INSERT INTO users (id, username, password, nickname, avatar, bio, role, created_at, updated_at) VALUES
(1, 'admin',   '$2a$10$nWSDHe6q.11oirF0wLfe1e51J0OK.d7kspqTMkJRXinuavPu2PIW.', '管理员小张', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',   '系统管理员，负责内容审核', 'admin', NOW() - INTERVAL 30 DAY, NOW() - INTERVAL 30 DAY),
(2, 'alice',   '$2a$10$nWSDHe6q.11oirF0wLfe1e51J0OK.d7kspqTMkJRXinuavPu2PIW.', '爱丽丝',     'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',  '热爱编程和分享的开发者',   'user',  NOW() - INTERVAL 25 DAY, NOW() - INTERVAL 25 DAY),
(3, 'bob',     '$2a$10$nWSDHe6q.11oirF0wLfe1e51J0OK.d7kspqTMkJRXinuavPu2PIW.', '鲍勃',       'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',    '全栈工程师 / 摄影爱好者',   'user',  NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 20 DAY),
(4, 'charlie', '$2a$10$nWSDHe6q.11oirF0wLfe1e51J0OK.d7kspqTMkJRXinuavPu2PIW.', '查理',       'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie','美食博主，分享烹饪技巧',   'user',  NOW() - INTERVAL 15 DAY, NOW() - INTERVAL 15 DAY),
(5, 'diana',   '$2a$10$nWSDHe6q.11oirF0wLfe1e51J0OK.d7kspqTMkJRXinuavPu2PIW.', '戴安娜',     'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',  '旅行达人，用镜头记录世界', 'user',  NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 10 DAY);

-- ==================== categories ====================
-- visible=true 的分类会在前台 Header 中展示，visible=false 的仅后台管理端可见
INSERT INTO categories (id, name, sort, visible, created_at, updated_at) VALUES
(1, '科技', 1, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(2, '编程', 2, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(3, '美食', 3, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(4, '旅行', 4, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(5, '音乐', 5, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(6, '游戏', 6, true,  NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(7, '生活', 7, false, NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY),
(8, '体育', 8, false, NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 28 DAY);

-- ==================== videos ====================
INSERT INTO videos (id, title, description, cover, playUrl, originalKey, m3u8Key, duration, status, viewCount, likeCount, commentCount, user_id, category_id, created_at, updated_at) VALUES
-- PUBLISHED（首页可见）
(1,  'Vue 3 组合式 API 完全指南',   '从 ref 到 watchEffect，带你彻底掌握 Vue 3 组合式 API 的核心概念和最佳实践。', 'https://picsum.photos/seed/vue3/480/270', 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/1.mp4', 'videos/hls/1.m3u8', 1820, 'PUBLISHED', 15234, 892, 56, 2, 2, NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 18 DAY),
(2,  'TypeScript 高级类型技巧',     '条件类型、映射类型、模板字面量类型……一网打尽 TS 高级类型的所有玩法。',     'https://picsum.photos/seed/ts/480/270',   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/2.mp4', 'videos/hls/2.m3u8', 1545, 'PUBLISHED', 8765,  521, 32, 2, 2, NOW() - INTERVAL 18 DAY, NOW() - INTERVAL 17 DAY),
(3,  'React vs Vue 2026 深度对比',   '从性能、生态、开发体验等多维度对比两大前端框架，帮你做出最佳选择。',       'https://picsum.photos/seed/rv/480/270',   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/3.mp4', 'videos/hls/3.m3u8', 2330, 'PUBLISHED', 23156, 1567, 128, 3, 2, NOW() - INTERVAL 15 DAY, NOW() - INTERVAL 14 DAY),
(4,  '在家做正宗日式拉面',          '从熬汤到揉面，手把手教你做出一碗不输餐厅的日式豚骨拉面。',                'https://picsum.photos/seed/ramen/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/4.mp4', 'videos/hls/4.m3u8', 980,  'PUBLISHED', 34567, 2345, 189, 4, 3, NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 11 DAY),
(5,  '15 分钟搞定番茄牛腩',         '简单快手的家常菜，新手也能一次成功！',                                    'https://picsum.photos/seed/tomato/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/5.mp4', 'videos/hls/5.m3u8', 915,  'PUBLISHED', 9876,  432, 21, 4, 3, NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY),
(6,  '冰岛极光之旅 VLOG',           '在零下20度的冰岛追逐极光，这是最震撼的一次旅行体验。',                      'https://picsum.photos/seed/iceland/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/6.mp4', 'videos/hls/6.m3u8', 3450, 'PUBLISHED', 45678, 3210, 234, 5, 4, NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 7 DAY),
(7,  '日本京都樱花季',             '三月底的京都，满城樱花烂漫，用镜头记录下最美的瞬间。',                      'https://picsum.photos/seed/kyoto/480/270', 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/7.mp4', 'videos/hls/7.m3u8', 2840, 'PUBLISHED', 12345, 678, 45, 5, 4, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 5 DAY),
(8,  '用 AI 生成音乐的奇妙实验',     '借助开源大模型，AI 也能创作出令人惊艳的音乐作品。',                        'https://picsum.photos/seed/aimusic/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/8.mp4', 'videos/hls/8.m3u8', 1260, 'PUBLISHED', 6789,  345, 12, 3, 5, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 4 DAY),
(9,  'Docker 入门到精通',          '容器化部署不再难，从 Dockerfile 到 docker-compose 全流程实战。',           'https://picsum.photos/seed/docker/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/9.mp4', 'videos/hls/9.m3u8', 1980, 'PUBLISHED', 11234, 567, 34, 2, 1, NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 3 DAY),
(10, '2026 前端工程化最佳实践',     'Vite + pnpm + Monorepo，构建现代前端工程的完整方案。',                    'https://picsum.photos/seed/fe/480/270',   'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/10.mp4','videos/hls/10.m3u8',1675, 'PUBLISHED', 5432,  234, 8,  3, 1, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 2 DAY),
(11, '塞尔达传说：王国之泪速通',    '2小时通关全流程，带你领略海拉鲁大陆的终极速通技巧。',                     'https://picsum.photos/seed/zelda/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/11.mp4','videos/hls/11.m3u8',7200, 'PUBLISHED', 78901, 4567, 312, 3, 6, NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 1 DAY),
(12, '手搓电子琴：从零到演奏',      '用 Arduino 和几个按钮，做出一台能演奏完整曲子的电子琴。',                 'https://picsum.photos/seed/synth/480/270','https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 'videos/original/12.mp4','videos/hls/12.m3u8',1560, 'PUBLISHED', 4567,  189, 7,  3, 5, NOW() - INTERVAL 1 DAY, NOW()),

-- 其他状态（首页不可见，"我的视频"页面可见）
(13, 'Kafka 深度解析（草稿）',      '正在整理 Kafka 消息队列的核心原理和最佳实践……', '', '', 'videos/original/13.mp4', '', 0, 'DRAFT',           0,    0,   0,  2, 1, NOW() - INTERVAL 1 DAY, NOW()),
(14, '机审中的测试视频',            '这段视频正在等待机审结果。',                    '', '', 'videos/original/14.mp4', '', 0, 'PENDING_REVIEW',  0,    0,   0,  4, 3, NOW() - INTERVAL 12 HOUR, NOW()),
(15, '待人工审核的内容',            '机审置信度较低，需要管理员人工复核。',          '', '', 'videos/original/15.mp4', '', 0, 'PENDING_MANUAL',  0,    0,   0,  5, 4, NOW() - INTERVAL 6 HOUR, NOW()),
(16, '已设为不公开的旅行 VLOG',     '暂时设为不公开，等剪辑完再发布。',              '', '', 'videos/original/16.mp4', '', 0, 'PRIVATE',         123,  12,  3,  5, 4, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 2 DAY),
(17, '被管理员下架的视频',          '因内容违规被管理员下架。',                      '', '', 'videos/original/17.mp4', '', 0, 'UNPUBLISHED',     5678, 234, 56, 3, 6, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 4 DAY),
(18, '机审拒绝的视频',             '内容不符合社区规范，已被拒绝。',                '', '', 'videos/original/18.mp4', '', 0, 'REJECTED',        0,    0,   0,  4, 3, NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 3 DAY),
(19, '转码失败的视频',             'FFmpeg 处理时出错，可以重试。',                 '', '', 'videos/original/19.mp4', '', 0, 'FAILED',          0,    0,   0,  2, 1, NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY),
(20, '正在转码的视频',             '上传成功，正在转码中……',                       '', '', 'videos/original/20.mp4', '', 0, 'PROCESSING',      0,    0,   0,  3, 2, NOW() - INTERVAL 1 HOUR, NOW());
