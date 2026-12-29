package com.notekoi.core.ui.components

import org.junit.Assert.assertEquals
import org.junit.Test

class BottomBarPillLayoutTest {

    @Test
    fun fiveTabs_equalWeight_alignsEachSlotWithGap() {
        val layout0 = computeBottomBarPillLayout(
            trackWidthPx = 416f,
            innerPaddingPx = 4f,
            gapPx = 2f,
            tabCount = 5,
            selectedIndex = 0,
        )
        // available = 416 - 8 - 8 = 400 -> 80px per tab
        assertEquals(80f, layout0.pillWidthPx, 0.001f)
        assertEquals(0f, layout0.pillOffsetPx, 0.001f)

        val layout2 = computeBottomBarPillLayout(
            trackWidthPx = 416f,
            innerPaddingPx = 4f,
            gapPx = 2f,
            tabCount = 5,
            selectedIndex = 2,
        )
        assertEquals(80f, layout2.pillWidthPx, 0.001f)
        assertEquals(164f, layout2.pillOffsetPx, 0.001f)

        val layout4 = computeBottomBarPillLayout(
            trackWidthPx = 416f,
            innerPaddingPx = 4f,
            gapPx = 2f,
            tabCount = 5,
            selectedIndex = 4,
        )
        assertEquals(80f, layout4.pillWidthPx, 0.001f)
        assertEquals(328f, layout4.pillOffsetPx, 0.001f)
    }

    @Test
    fun largeFontScale_selectedTabGetsWiderWeight() {
        val layout = computeBottomBarPillLayout(
            trackWidthPx = 368f,
            innerPaddingPx = 4f,
            gapPx = 2f,
            tabCount = 5,
            selectedIndex = 1,
            selectedWeight = 1.55f,
        )
        // available = 368 - 8 - 8 = 352; totalWeight = 4 + 1.55 = 5.55
        val unit = 352f / 5.55f
        assertEquals(unit * 1.55f, layout.pillWidthPx, 0.01f)
        assertEquals(unit + 2f, layout.pillOffsetPx, 0.01f)
    }

    @Test
    fun emptyOrOutOfBounds_clampsSafely() {
        val empty = computeBottomBarPillLayout(400f, 4f, 2f, 0, 0)
        assertEquals(0f, empty.pillWidthPx, 0.001f)
        assertEquals(0f, empty.pillOffsetPx, 0.001f)

        val clamped = computeBottomBarPillLayout(416f, 4f, 2f, 5, 99)
        assertEquals(80f, clamped.pillWidthPx, 0.001f)
        assertEquals(328f, clamped.pillOffsetPx, 0.001f)
    }
}
