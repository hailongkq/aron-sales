-- Đã chạy tay ngày 29/11/2026 (không qua migration): nâng giới hạn file của bucket evidence lên 25 MB
-- để đính kèm được bản scan hợp đồng.
update storage.buckets set file_size_limit = 26214400 where id = 'evidence';
