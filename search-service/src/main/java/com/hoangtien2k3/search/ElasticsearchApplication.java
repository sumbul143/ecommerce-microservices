package com.hoangtien2k3.search;

import com.hoangtien2k3.commonlib.security.BaseSecurityConfig;
import com.hoangtien2k3.search.config.ServiceUrlConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.FilterType;

@EnableConfigurationProperties(ServiceUrlConfig.class)
@SpringBootApplication
@ComponentScan(
        basePackages = "com.hoangtien2k3",
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = BaseSecurityConfig.class
        )
)
@Configuration
public class ElasticsearchApplication {

    public static void main(String[] args) {
        SpringApplication.run(ElasticsearchApplication.class, args);
    }

}
