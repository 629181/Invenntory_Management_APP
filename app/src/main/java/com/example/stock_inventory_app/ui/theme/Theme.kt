package com.example.stock_inventory_app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val DarkColorScheme = darkColorScheme(
    primary = TealPrimaryLight,
    onPrimary = SurfaceDark,
    primaryContainer = TealDarkContainer,
    onPrimaryContainer = TealPrimaryContainer,
    secondary = SecondarySlate,
    secondaryContainer = SecondarySlateContainer,
    background = SurfaceDark,
    surface = CardDark
)

private val LightColorScheme = lightColorScheme(
    primary = TealPrimary,
    onPrimary = CardBackground,
    primaryContainer = TealPrimaryContainer,
    onPrimaryContainer = OnTealPrimaryContainer,
    secondary = SecondarySlate,
    secondaryContainer = SecondarySlateContainer,
    background = SurfaceBackground,
    surface = CardBackground,
    onBackground = TextPrimary,
    onSurface = TextPrimary
)

@Composable
fun Stock_Inventory_AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false, // Disabled dynamic color to preserve custom financial branding
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
