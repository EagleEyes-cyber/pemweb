SELECT kode, nama, sks
FROM matkul
WHERE sks = 3
ORDER BY nama;

INSERT INTO mahasiswa (nim, nama)
VALUES ('124140019', 'Jova Pratama Nihanda');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  (4, 1, 3),
  (4, 2, 3),
  (4, 3, 3);

SELECT m.nim, m.nama AS nama_mahasiswa, k.kode, k.nama AS nama_matkul, k.sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY m.nama, k.nama;

SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs
JOIN mahasiswa m ON m.id = krs.mahasiswa_id
JOIN matkul k ON k.id = krs.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6
ORDER BY total_sks DESC;