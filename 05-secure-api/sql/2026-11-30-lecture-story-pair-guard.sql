-- 2026-11-30 적용됨(운영 DB, 운영자 "고쳐")
-- 강의 결제에 함께 여는 스토리는 강 번호와 편 번호가 달라도 된다(오즈 6강 → 2편 · 어린 왕자 40강 → 12편).
--   옛 규칙(v_episode_groups = 1)은 '강 N = 편 N' 시절 것이라 11-02 오즈 표·11-10 어린 왕자 묶음부터 강의 결제를 막았다.
--   허용 조합: 같은 책 · 강의 1행 + 스토리 1행. 다른 책 스토리·장(reader_chapter)·강의 2행은 그대로 거절.
--   이 함수는 service_role 만 실행한다(anon·authenticated 실행 권한 없음 확인) — 어느 편을 넣을지는 워커가 정한다.
-- 적용 뒤 md5(replace(prosrc, E'\r\n', E'\n')) = 6e4b3ae5c7ab6f29fdae0c3d9794f19a
do $$ declare d text; n int; begin
  select pg_get_functiondef(oid) into d from pg_proc where proname = 'spend_content_points_atomic';
  n := (length(d) - length(replace(d, 'and v_episode_groups = 1', ''))) / length('and v_episode_groups = 1');
  if n <> 1 then raise exception 'anchor count %', n; end if;
  execute replace(d, 'and v_episode_groups = 1', 'and (v_episode_groups = 1 or (v_rows = 2 and v_story_rows = 1))');
end $$;
-- 되돌리기: 위 replace 의 두 문자열을 맞바꿔 다시 실행.
