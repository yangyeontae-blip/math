-- 저장 파일 순번(2026-12-20): 옛 저장 파일로 되돌리기(거래 뒤 아이템 두 배)를 막아요.
-- profile_tag는 캐릭터 번호를 서버 비밀로 HMAC한 지문이라 별명·레벨·IP 같은 개인정보가 없어요.
CREATE TABLE IF NOT EXISTS `save_file_serials` (
	`profile_tag` text PRIMARY KEY NOT NULL,
	`serial` integer NOT NULL,
	`updated_at` integer NOT NULL
);
