.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara570 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara570 demo

grafico:
	./bin/ara570 grafico > assets/grafico.svg

serve:
	./bin/ara570 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara570 grafico > /tmp/ara570-grafico-check.svg
	diff assets/grafico.svg /tmp/ara570-grafico-check.svg
	./bin/ara570 demo > /dev/null
	./bin/ara570 analisar exemplo/impostos.json > /dev/null

clean:
	rm -rf node_modules dist
