package com.hoangtien2k3.search.service;

import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import com.hoangtien2k3.search.constant.documentations.ProductField;
import com.hoangtien2k3.search.constant.enums.SortType;
import com.hoangtien2k3.search.document.Product;
import com.hoangtien2k3.search.viewmodel.ProductGetVm;
import com.hoangtien2k3.search.viewmodel.ProductListGetVm;
import com.hoangtien2k3.search.viewmodel.ProductNameGetVm;
import com.hoangtien2k3.search.viewmodel.ProductNameListVm;
import java.util.List;
import org.elasticsearch.common.unit.Fuzziness;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.client.elc.NativeQueryBuilder;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHitSupport;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.SearchPage;
import org.springframework.data.elasticsearch.core.query.FetchSourceFilter;
import org.springframework.stereotype.Service;

@Service
public class ProductService {
    private final ElasticsearchOperations elasticsearchOperations;

    public ProductService(ElasticsearchOperations elasticsearchOperations) {
        this.elasticsearchOperations = elasticsearchOperations;
    }

    public ProductListGetVm findProductAdvance(String keyword,
                                               Integer page,
                                               Integer size,
                                               String category,
                                               Double minPrice,
                                               Double maxPrice,
                                               SortType sortType) {
        NativeQueryBuilder nativeQuery = NativeQuery.builder()
                .withPageable(PageRequest.of(page, size));

        // Build keyword query: match-all when blank, otherwise per-word fuzzy + wildcard
        if (keyword == null || keyword.isBlank()) {
            nativeQuery.withQuery(q -> q.matchAll(m -> m));
        } else {
            // Split into individual words so "phone laptop" matches products containing
            // either "phone" OR "laptop" (not the literal phrase "phone laptop")
            String[] words = keyword.trim().split("\\s+");
            nativeQuery.withQuery(q -> q
                    .bool(outerBool -> {
                        for (String word : words) {
                            String lcWord = word.toLowerCase();
                            // Each word contributes a should clause: fuzzy OR wildcard match
                            outerBool.should(s -> s
                                    .bool(wb -> wb
                                            .should(fs -> fs
                                                    .multiMatch(m -> m
                                                            .fields(ProductField.NAME)
                                                            .query(word)
                                                            .fuzziness(Fuzziness.ONE.asString())
                                                    )
                                            )
                                            .should(ws -> ws
                                                    .wildcard(w -> w
                                                            .field(ProductField.NAME)
                                                            .wildcard("*" + lcWord + "*")
                                                            .caseInsensitive(true)
                                                    )
                                            )
                                            .minimumShouldMatch("1")
                                    )
                            );
                        }
                        return outerBool.minimumShouldMatch("1");
                    })
            );
        }

        nativeQuery.withFilter(f -> f
                .bool(b -> {
                    filterByCategory(category, b);
                    filterByPriceRange(minPrice, maxPrice, b);
                    return b;
                })
        );

        if (sortType == SortType.PRICE_ASC) {
            nativeQuery.withSort(Sort.by(Sort.Direction.ASC, ProductField.PRICE));
        } else if (sortType == SortType.PRICE_DESC) {
            nativeQuery.withSort(Sort.by(Sort.Direction.DESC, ProductField.PRICE));
        } else {
            nativeQuery.withSort(Sort.by(Sort.Direction.DESC, ProductField.CREATE_ON));
        }

        SearchHits<Product> searchHitsResult = elasticsearchOperations.search(nativeQuery.build(), Product.class);
        SearchPage<Product> productPage = SearchHitSupport.searchPageFor(searchHitsResult, nativeQuery.getPageable());

        List<ProductGetVm> productListVmList = searchHitsResult.stream()
                .map(i -> ProductGetVm.fromModel(i.getContent())).toList();

        return new ProductListGetVm(
                productListVmList,
                productPage.getNumber(),
                productPage.getSize(),
                productPage.getTotalElements(),
                productPage.getTotalPages(),
                productPage.isLast());
    }

    private void filterByCategory(String category, BoolQuery.Builder b) {
        if (category != null && !category.isBlank()) {
            b.must(m -> m.term(t -> t
                    .field(ProductField.CATEGORY)
                    .value(category)
                    .caseInsensitive(true)));
        }
    }

    private void filterByPriceRange(Number min, Number max, BoolQuery.Builder b) {
        if (min != null || max != null) {
            b.must(m -> m.range(r -> r
                    .field(ProductField.PRICE)
                    .from(min != null ? min.toString() : null)
                    .to(max != null ? max.toString() : null)));
        }
    }

    public ProductNameListVm autoCompleteProductName(final String keyword) {
        NativeQuery matchQuery = NativeQuery.builder()
                .withQuery(q -> q.matchPhrasePrefix(
                        matchPhrasePrefix -> matchPhrasePrefix.field("name").query(keyword)
                ))
                .withSourceFilter(new FetchSourceFilter(new String[]{"name"}, null))
                .build();
        SearchHits<Product> result = elasticsearchOperations.search(matchQuery, Product.class);
        List<Product> products = result.stream().map(SearchHit::getContent).toList();
        return new ProductNameListVm(products.stream().map(ProductNameGetVm::fromModel).toList());
    }
}
