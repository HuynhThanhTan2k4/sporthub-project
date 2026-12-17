package com.sporthub;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SporthubBeApplicationTests extends AbstractIntegrationTest {

    @Test
    void contextAndFlywaySchemaLoadCleanlyOnIsolatedTestDatabase() {
        Integer settingsCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM system_settings",
                Integer.class
        );
        assertThat(settingsCount).isGreaterThanOrEqualTo(8);
    }
}
