export default function pretendardFontDisplayOptional() {
    return {
        postcssPlugin: "pretendard-font-display-optional",
        AtRule(atRule) {
            if (atRule.name !== "font-face") {
                return;
            }

            let isPretendard = false;
            let fontDisplayDeclaration = null;

            atRule.walkDecls((declaration) => {
                if (
                    declaration.prop === "font-family"
                    && declaration.value.includes("Pretendard Variable")
                ) {
                    isPretendard = true;
                }

                if (declaration.prop === "font-display") {
                    fontDisplayDeclaration = declaration;
                }
            });

            if (isPretendard && fontDisplayDeclaration) {
                fontDisplayDeclaration.value = "optional";
            }
        },
    };
}

pretendardFontDisplayOptional.postcss = true;
