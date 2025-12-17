package com.nexus.plugin.api;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import com.nexus.plugin.NexusPlugin;

import java.io.*;
import java.lang.reflect.Type;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.CompletableFuture;

public class ApiClient {
    private final String baseUrl;
    private final HttpClient httpClient;
    private final Gson gson;
    
    public ApiClient(String baseUrl) {
        this.baseUrl = baseUrl;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
        this.gson = new Gson();
    }
    
    public <T> CompletableFuture<T> get(String endpoint, Class<T> responseType) {
        return sendRequest("GET", endpoint, null, responseType);
    }
    
    public <T> CompletableFuture<List<T>> getList(String endpoint, Class<T> elementType) {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + endpoint))
            .header("Content-Type", "application/json")
            .GET()
            .build();
        
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    Type listType = TypeToken.getParameterized(List.class, elementType).getType();
                    return gson.fromJson(response.body(), listType);
                }
                NexusPlugin.LOGGER.error("API Error: {} - {}", response.statusCode(), response.body());
                return new ArrayList<T>();
            })
            .exceptionally(e -> {
                NexusPlugin.LOGGER.error("API Request failed: {}", e.getMessage());
                return new ArrayList<>();
            });
    }
    
    public <T> CompletableFuture<T> post(String endpoint, Object body, Class<T> responseType) {
        return sendRequest("POST", endpoint, body, responseType);
    }
    
    public <T> CompletableFuture<T> patch(String endpoint, Object body, Class<T> responseType) {
        return sendRequest("PATCH", endpoint, body, responseType);
    }
    
    public CompletableFuture<Boolean> delete(String endpoint) {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + endpoint))
            .header("Content-Type", "application/json")
            .DELETE()
            .build();
        
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> response.statusCode() >= 200 && response.statusCode() < 300)
            .exceptionally(e -> {
                NexusPlugin.LOGGER.error("API Delete failed: {}", e.getMessage());
                return false;
            });
    }
    
    public <T> CompletableFuture<T> delete(String endpoint, Class<T> responseType) {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + endpoint))
            .header("Content-Type", "application/json")
            .DELETE()
            .build();
        
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    if (responseType == Void.class) return null;
                    return gson.fromJson(response.body(), responseType);
                }
                NexusPlugin.LOGGER.error("API Delete failed: {} - {}", response.statusCode(), response.body());
                return null;
            })
            .exceptionally(e -> {
                NexusPlugin.LOGGER.error("API Delete failed: {}", e.getMessage());
                return null;
            });
    }
    
    public CompletableFuture<String> getRaw(String endpoint) {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + endpoint))
            .header("Content-Type", "application/json")
            .GET()
            .build();
        
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    return response.body();
                }
                return "{}";
            })
            .exceptionally(e -> {
                NexusPlugin.LOGGER.error("API Request failed: {}", e.getMessage());
                return "{}";
            });
    }
    
    private <T> CompletableFuture<T> sendRequest(String method, String endpoint, Object body, Class<T> responseType) {
        HttpRequest.Builder builder = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + endpoint))
            .header("Content-Type", "application/json");
        
        if (body != null) {
            String jsonBody = gson.toJson(body);
            builder.method(method, HttpRequest.BodyPublishers.ofString(jsonBody));
        } else {
            builder.method(method, HttpRequest.BodyPublishers.noBody());
        }
        
        HttpRequest request = builder.build();
        
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    if (responseType == Void.class) return null;
                    return gson.fromJson(response.body(), responseType);
                }
                NexusPlugin.LOGGER.error("API Error: {} - {}", response.statusCode(), response.body());
                return null;
            })
            .exceptionally(e -> {
                NexusPlugin.LOGGER.error("API Request failed: {}", e.getMessage());
                return null;
            });
    }
}
