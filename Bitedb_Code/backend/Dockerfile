# Build stage
FROM golang:1.26-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o bitedb .

# Final stage
FROM alpine:latest
WORKDIR /app
RUN apk add --no-cache ca-certificates
COPY --from=builder /app/bitedb .
COPY --from=builder /app/uploads ./uploads
ENV PORT=8080
EXPOSE 8080
CMD ["./bitedb"]
