package com.sporthub.field.repository;

import com.sporthub.field.entity.SubField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SubFieldRepository extends JpaRepository<SubField, Long> {

    // Projection gọn để nhận cặp (fieldId, fieldType) mà không cần ép kiểu Object[]
    interface FieldTypeRow {
        Long getFieldId();
        String getFieldType();
    }

    // ===== 1. GOM LOẠI SÂN ĐANG HOẠT ĐỘNG CHO NHIỀU CỤM SÂN TRONG 1 QUERY (TRÁNH N+1) =====
    @Query("""
            SELECT DISTINCT sf.fieldId AS fieldId, sf.fieldType AS fieldType
            FROM SubField sf
            WHERE sf.fieldId IN :fieldIds AND sf.status = 'ACTIVE'
            """)
    List<FieldTypeRow> findActiveFieldTypesByFieldIds(@Param("fieldIds") List<Long> fieldIds);
    // ===== 2. LẤY DANH SÁCH SÂN CON ĐANG HOẠT ĐỘNG CỦA 1 CỤM SÂN (XẾP THEO TÊN SÂN) =====
    List<SubField> findByFieldIdAndStatusOrderByNameAsc(Long fieldId, String status);

    List<SubField> findByFieldIdOrderByNameAsc(Long fieldId);

    long countByFieldIdInAndStatus(List<Long> fieldIds, String status);
}